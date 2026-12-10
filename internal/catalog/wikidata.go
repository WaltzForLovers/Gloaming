package catalog

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"
)

const filmSearchLimit = 15

var filmTypes = map[string]bool{
	"Q11424":  true, // film
	"Q202866": true, // animated film
	"Q506240": true, // television film
	"Q93204":  true, // documentary film
	"Q24862":  true, // short film
}

type Wikidata struct {
	wiki   string
	pages  string
	sparql string
	http   *http.Client
	cache  Cache
}

func (c *Wikidata) WithCache(cache Cache) *Wikidata {
	c.cache = cache
	return c
}

func NewWikidata(wikiBase, pagesBase string) *Wikidata {
	wiki := strings.TrimRight(wikiBase, "/")
	sparql := wiki + "/sparql"
	if wiki == "https://www.wikidata.org" {
		sparql = "https://query.wikidata.org/sparql"
	}
	return &Wikidata{
		wiki:   wiki,
		pages:  strings.TrimRight(pagesBase, "/"),
		sparql: sparql,
		http:   &http.Client{},
	}
}

var filmGenreIDs = map[string]string{
	"Drama":           "Q130232",
	"Comedy":          "Q157443",
	"Action":          "Q188473",
	"Adventure":       "Q319221",
	"Crime":           "Q959790",
	"Mystery":         "Q1200678",
	"Thriller":        "Q2484376",
	"Romance":         "Q1054574",
	"Fantasy":         "Q157394",
	"Science-Fiction": "Q471839",
	"Horror":          "Q200092",
}

func (c *Wikidata) FilmsByGenre(ctx context.Context, genre string, limit int) ([]Show, error) {
	genreID, ok := filmGenreIDs[genre]
	if !ok {
		return nil, nil
	}
	query := "SELECT ?film WHERE { ?film wdt:P31 wd:Q11424; wdt:P136 wd:" + genreID +
		"; wikibase:sitelinks ?links. FILTER(?links > 40) } ORDER BY DESC(?links) LIMIT " + strconv.Itoa(limit)
	var payload struct {
		Results struct {
			Bindings []struct {
				Film struct {
					Value string `json:"value"`
				} `json:"film"`
			} `json:"bindings"`
		} `json:"results"`
	}
	if err := c.patient(ctx, func() error {
		return c.get(ctx, c.sparql+"?"+url.Values{"query": {query}, "format": {"json"}}.Encode(), &payload)
	}); err != nil {
		return nil, err
	}
	ids := make([]string, 0, len(payload.Results.Bindings))
	for _, binding := range payload.Results.Bindings {
		id := binding.Film.Value[strings.LastIndex(binding.Film.Value, "/")+1:]
		if strings.HasPrefix(id, "Q") {
			ids = append(ids, id)
		}
	}
	if len(ids) == 0 {
		return nil, nil
	}
	var films []Show
	var titles []string
	for start := 0; start < len(ids) && len(films) < limit; start += 4 {
		end := min(start+4, len(ids))
		var part []Show
		var names []string
		err := c.patient(ctx, func() error {
			var err error
			part, names, err = c.films(ctx, ids[start:end], limit-len(films))
			return err
		})
		if err != nil {
			if len(films) == 0 {
				return nil, err
			}
			break
		}
		films = append(films, part...)
		titles = append(titles, names...)
	}
	if len(films) == 0 {
		return nil, nil
	}
	pctx, pcancel := context.WithTimeout(ctx, 4*time.Second)
	defer pcancel()
	posters, _ := c.posters(pctx, titles)
	for i := range films {
		films[i].Genres = []string{genre}
		if i < len(titles) && titles[i] != "" {
			films[i].Poster = posters[titles[i]]
		}
	}
	return films, nil
}

func (c *Wikidata) SearchFilms(ctx context.Context, query string) ([]Show, error) {
	ids, err := c.searchIDs(ctx, query)
	if err != nil || len(ids) == 0 {
		return nil, err
	}
	films, titles, err := c.films(ctx, ids, searchLimit)
	if err != nil || len(films) == 0 {
		return films, err
	}
	pctx, pcancel := context.WithTimeout(ctx, time.Second)
	defer pcancel()
	posters, err := c.posters(pctx, titles)
	if err != nil {
		return films, nil
	}
	for i, title := range titles {
		if title == "" || i >= len(films) {
			continue
		}
		films[i].Poster = posters[title]
	}
	return films, nil
}

func (c *Wikidata) patient(ctx context.Context, call func() error) error {
	var err error
	for attempt := range 3 {
		err = call()
		if err != statusError(http.StatusTooManyRequests) {
			return err
		}
		select {
		case <-time.After(time.Duration(attempt+1) * 10 * time.Second):
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	return err
}

func (c *Wikidata) searchIDs(ctx context.Context, query string) ([]string, error) {
	type batch struct {
		lang string
		ids  []string
		err  error
	}
	ch := make(chan batch, 2)
	for _, lang := range []string{"ru", "en"} {
		go func(lang string) {
			ids, err := c.searchLang(ctx, query, lang)
			ch <- batch{lang: lang, ids: ids, err: err}
		}(lang)
	}
	found := map[string]batch{}
	var last error
	ok := 0
	for range 2 {
		part := <-ch
		found[part.lang] = part
		if part.err != nil {
			last = part.err
			continue
		}
		ok++
	}
	if ok == 0 && last != nil {
		return nil, last
	}
	seen := map[string]bool{}
	ids := make([]string, 0, filmSearchLimit)
	for _, lang := range []string{"ru", "en"} {
		for _, id := range found[lang].ids {
			if id == "" || seen[id] {
				continue
			}
			seen[id] = true
			ids = append(ids, id)
		}
	}
	if len(ids) > 20 {
		ids = ids[:20]
	}
	return ids, nil
}

func (c *Wikidata) searchLang(ctx context.Context, query, lang string) ([]string, error) {
	endpoint := c.wiki + "/w/api.php?" + url.Values{
		"action":   {"wbsearchentities"},
		"search":   {query},
		"language": {lang},
		"format":   {"json"},
		"type":     {"item"},
		"limit":    {strconv.Itoa(filmSearchLimit)},
	}.Encode()
	var payload struct {
		Search []struct {
			ID string `json:"id"`
		} `json:"search"`
	}
	if err := c.get(ctx, endpoint, &payload); err != nil {
		return nil, err
	}
	ids := make([]string, 0, len(payload.Search))
	for _, item := range payload.Search {
		if strings.HasPrefix(item.ID, "Q") {
			ids = append(ids, item.ID)
		}
	}
	return ids, nil
}

func (c *Wikidata) films(ctx context.Context, ids []string, limit int) ([]Show, []string, error) {
	endpoint := c.wiki + "/w/api.php?" + url.Values{
		"action":     {"wbgetentities"},
		"ids":        {strings.Join(ids, "|")},
		"props":      {"labels|descriptions|claims|sitelinks"},
		"languages":  {"ru|en"},
		"sitefilter": {"ruwiki|enwiki"},
		"format":     {"json"},
	}.Encode()
	var payload struct {
		Entities map[string]wikiEntity `json:"entities"`
	}
	if err := c.get(ctx, endpoint, &payload); err != nil {
		return nil, nil, err
	}
	films := make([]Show, 0, len(ids))
	titles := make([]string, 0, len(ids))
	for _, id := range ids {
		entity, ok := payload.Entities[id]
		if !ok || !entity.film() {
			continue
		}
		show, title, ok := entity.show(id)
		if !ok {
			continue
		}
		films = append(films, show)
		titles = append(titles, title)
		if len(films) == limit {
			break
		}
	}
	return films, titles, nil
}

func (c *Wikidata) posters(ctx context.Context, titles []string) (map[string]string, error) {
	found := make(map[string]string, len(titles))
	var mu sync.Mutex
	var wg sync.WaitGroup
	sem := make(chan struct{}, 4)
	for _, title := range titles {
		if title == "" {
			continue
		}
		wg.Add(1)
		go func(title string) {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()
			poster, err := c.poster(ctx, title)
			if err != nil || poster == "" {
				return
			}
			mu.Lock()
			found[title] = poster
			mu.Unlock()
		}(title)
	}
	wg.Wait()
	return found, nil
}

func (c *Wikidata) Poster(ctx context.Context, title string) (string, error) {
	if title == "" {
		return "", nil
	}
	return c.poster(ctx, title)
}

func (c *Wikidata) poster(ctx context.Context, title string) (string, error) {
	endpoint := c.pages + "/api/rest_v1/page/summary/" + url.PathEscape(title)
	var payload struct {
		Thumbnail struct {
			Source string `json:"source"`
		} `json:"thumbnail"`
	}
	if err := c.get(ctx, endpoint, &payload); err != nil {
		return "", err
	}
	return payload.Thumbnail.Source, nil
}

func (c *Wikidata) get(ctx context.Context, endpoint string, dest any) error {
	body, status, err := loadBody(ctx, c.http, c.cache, userAgent, endpoint)
	if err != nil {
		return err
	}
	if status != http.StatusOK {
		return statusError(status)
	}
	if err := json.Unmarshal(body, dest); err != nil {
		return err
	}
	return nil
}

type statusError int

func (e statusError) Error() string { return "catalog status " + strconv.Itoa(int(e)) }

func errStatus(code int) error { return statusError(code) }

type wikiEntity struct {
	Labels map[string]struct {
		Value string `json:"value"`
	} `json:"labels"`
	Descriptions map[string]struct {
		Value string `json:"value"`
	} `json:"descriptions"`
	Sitelinks map[string]struct {
		Title string `json:"title"`
	} `json:"sitelinks"`
	Claims map[string][]struct {
		MainSnak struct {
			DataValue struct {
				Value json.RawMessage `json:"value"`
			} `json:"datavalue"`
		} `json:"mainsnak"`
	} `json:"claims"`
}

func (e wikiEntity) film() bool {
	for _, claim := range e.Claims["P31"] {
		var value struct {
			ID string `json:"id"`
		}
		if json.Unmarshal(claim.MainSnak.DataValue.Value, &value) == nil && filmTypes[value.ID] {
			return true
		}
	}
	return false
}

func (e wikiEntity) show(id string) (Show, string, bool) {
	number, err := strconv.Atoi(strings.TrimPrefix(id, "Q"))
	name := e.Labels["en"].Value
	if name == "" {
		name = articleName(e.Sitelinks["enwiki"].Title)
	}
	if name == "" {
		name = e.Labels["ru"].Value
	}
	if err != nil || number <= 0 || name == "" {
		return Show{}, "", false
	}
	title := e.Sitelinks["enwiki"].Title
	if title == "" {
		title = e.Sitelinks["ruwiki"].Title
	}
	summary := e.Descriptions["en"].Value
	if summary == "" {
		summary = e.Descriptions["ru"].Value
	}
	return Show{
		ID:        number,
		Source:    sourceWikidata,
		Name:      name,
		Year:      e.year(),
		Runtime:   e.minutes(),
		WikiTitle: title,
		Summary:   summary,
	}, title, true
}

func articleName(title string) string {
	if open := strings.LastIndex(title, " ("); open > 0 && strings.HasSuffix(title, ")") {
		return title[:open]
	}
	return title
}

func (e wikiEntity) year() int {
	best := 0
	for _, claim := range e.Claims["P577"] {
		var value struct {
			Time string `json:"time"`
		}
		if json.Unmarshal(claim.MainSnak.DataValue.Value, &value) != nil || len(value.Time) < 5 {
			continue
		}
		year, err := strconv.Atoi(strings.TrimPrefix(value.Time[:5], "+"))
		if err != nil || year <= 0 {
			continue
		}
		if best == 0 || year < best {
			best = year
		}
	}
	return best
}

func (e wikiEntity) minutes() int {
	for _, claim := range e.Claims["P2047"] {
		var value struct {
			Amount string `json:"amount"`
			Unit   string `json:"unit"`
		}
		if json.Unmarshal(claim.MainSnak.DataValue.Value, &value) != nil {
			continue
		}
		amount, err := strconv.Atoi(strings.TrimPrefix(value.Amount, "+"))
		if err != nil || amount <= 0 {
			continue
		}
		switch {
		case strings.HasSuffix(value.Unit, "Q7727"):
			return amount
		case strings.HasSuffix(value.Unit, "Q11574"):
			if amount >= 60 {
				return amount / 60
			}
		case strings.HasSuffix(value.Unit, "Q25235"):
			return amount * 60
		}
	}
	return 0
}
