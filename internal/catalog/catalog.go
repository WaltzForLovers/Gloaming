package catalog

import (
	"context"
	"errors"
	"html"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/WaltzForLovers/Gloaming/internal/apperr"
	"github.com/WaltzForLovers/Gloaming/internal/mail"
	"github.com/WaltzForLovers/Gloaming/internal/storage"
)

const (
	searchLimit    = 10
	sourceTVMaze   = "tvmaze"
	sourceWikidata = "wikidata"
	sourceAniList  = "anilist"
	sourceManual   = "manual"
)

type Card struct {
	ID             int64
	ExternalID     int
	Name           string
	Year           int
	EpisodeCount   int
	AverageMinutes int
	Kind           string
	Poster         string
	Summary        string
	Genres         []string
	Reason         string
	Assembling     bool
	Rating         float64
}

type Show struct {
	ID             int
	Source         string
	Name           string
	Alias          string
	Year           int
	AverageRuntime int
	Runtime        int
	Episodes       int
	Poster         string
	WikiTitle      string
	Genres         []string
	Summary        string
	Rating         float64
}

type FilmClient interface {
	SearchFilms(ctx context.Context, query string) ([]Show, error)
}

type AnimeClient interface {
	SearchAnime(ctx context.Context, query string) ([]Show, error)
}

type Episode struct {
	Season       int
	Number       int
	Name         string
	Runtime      int
	SeasonPoster string
}

type EpisodeCard struct {
	ID      int64
	Number  int
	Name    string
	Runtime int
	Watched bool
}

type SeasonCard struct {
	ID       int64
	Number   int
	Poster   string
	Episodes []EpisodeCard
}

type Client interface {
	SearchShows(ctx context.Context, query string) ([]Show, error)
	Episodes(ctx context.Context, showID int) ([]Episode, error)
}

type Service struct {
	db            *storage.DB
	client        Client
	films         FilmClient
	anime         AnimeClient
	timeout       time.Duration
	grace         time.Duration
	filmWait      time.Duration
	episodeBudget time.Duration
	jobs          chan catalogJob
	pub           Publisher
	posters       posterStore
	mail          mail.Sender
}

type Publisher interface {
	Publish(ctx context.Context, topic string, key, value []byte) error
}

type posterStore interface {
	SaveRemote(ctx context.Context, titleID int64, rawURL string) (string, error)
}

func New(db *storage.DB, client Client) *Service {
	return &Service{
		db: db, client: client,
		timeout: 8 * time.Second, grace: 1500 * time.Millisecond, filmWait: 4 * time.Second, episodeBudget: 1500 * time.Millisecond,
	}
}

func (s *Service) UsePublisher(pub Publisher) *Service {
	s.pub = pub
	return s
}

func (s *Service) UsePosters(store posterStore) *Service {
	s.posters = store
	return s
}

func (s *Service) UseMail(sender mail.Sender) *Service {
	s.mail = sender
	return s
}

func (s *Service) WithFilms(films FilmClient) *Service {
	s.films = films
	return s
}

func (s *Service) WithAnime(anime AnimeClient) *Service {
	s.anime = anime
	return s
}

func KindOf(episodeCount int) string {
	switch {
	case episodeCount == 1:
		return "film"
	case episodeCount > 1:
		return "series"
	default:
		return ""
	}
}

func BuildCard(show Show, episodes []Episode) Card {
	average := show.AverageRuntime
	if average <= 0 {
		average = show.Runtime
	}
	if average <= 0 {
		average = meanRuntime(episodes)
	}
	return Card{
		ExternalID:     show.ID,
		Name:           show.Name,
		Year:           show.Year,
		EpisodeCount:   len(episodes),
		AverageMinutes: average,
		Kind:           KindOf(len(episodes)),
		Poster:         show.Poster,
	}
}

func (s *Service) Search(ctx context.Context, query string) ([]Card, error) {
	query = strings.TrimSpace(query)
	if utf8.RuneCountInString(query) < 2 {
		return nil, apperr.Validation("Enter at least two characters.")
	}
	catalogCtx, cancel := context.WithTimeout(ctx, s.timeout)
	defer cancel()

	type found struct {
		shows []Show
		err   error
	}
	filmCh := make(chan found, 1)
	showCh := make(chan found, 1)
	go func() {
		if s.films == nil {
			filmCh <- found{}
			return
		}
		shows, err := s.films.SearchFilms(catalogCtx, query)
		filmCh <- found{shows, err}
	}()
	go func() {
		shows, err := s.client.SearchShows(catalogCtx, query)
		showCh <- found{shows, err}
	}()
	animeCh := make(chan found, 1)
	animeCtx, animeCancel := context.WithTimeout(ctx, s.timeout)
	defer animeCancel()
	if s.anime != nil {
		go func() {
			shows, err := s.anime.SearchAnime(animeCtx, query)
			animeCh <- found{shows, err}
		}()
	}

	var showsFound, filmsFound found
	var showGot, filmGot bool
	var grace <-chan time.Time
	armGrace := func() {
		if grace != nil || showGot == filmGot {
			return
		}
		var wait time.Duration
		switch {
		case filmGot && filmsFound.err == nil && len(filmsFound.shows) > 0:
			wait = s.grace
		case showGot && showsFound.err == nil && len(showsFound.shows) > 0:
			wait = s.filmWait
		}
		if wait > 0 {
			grace = time.After(wait)
		}
	}
	for !(showGot && filmGot) {
		select {
		case filmsFound = <-filmCh:
			filmGot = true
			armGrace()
		case showsFound = <-showCh:
			showGot = true
			armGrace()
		case <-grace:
			cancel()
			goto answered
		case <-catalogCtx.Done():
			goto answered
		}
	}
answered:
	if !showGot {
		select {
		case showsFound = <-showCh:
			showGot = true
		default:
			showsFound.err = context.DeadlineExceeded
		}
	}
	if !filmGot {
		select {
		case filmsFound = <-filmCh:
		default:
			filmsFound.err = context.DeadlineExceeded
		}
	}
	var animeFound found
	if s.anime != nil {
		select {
		case animeFound = <-animeCh:
		case <-time.After(s.grace):
			animeFound.err = context.DeadlineExceeded
		case <-ctx.Done():
			animeFound.err = ctx.Err()
		}
		animeCancel()
	}
	shows, showErr := showsFound.shows, showsFound.err
	var episodes [][]Episode
	var epErrs []error
	if showErr != nil {
		shows = nil
	} else if len(shows) > 0 {
		budget := s.episodeBudget
		if budget <= 0 {
			budget = s.timeout
		}
		epCtx, epCancel := context.WithTimeout(ctx, budget)
		episodes, epErrs = s.fetchEpisodes(epCtx, shows)
		epCancel()
	}
	if filmsFound.err != nil {
		filmsFound.shows = nil
	}
	if animeFound.err != nil {
		animeFound.shows = nil
	}
	merged := mergeResults(query, shows, episodes, epErrs, filmsFound.shows, animeFound.shows)
	if len(merged) == 0 {
		if err := errors.Join(showErr, filmsFound.err, animeFound.err); err != nil {
			return nil, apperr.CatalogUnavailable().WithCause(err)
		}
		return nil, apperr.TitleNotFound()
	}

	cards := make([]Card, 0, len(merged))
	for _, item := range merged {
		episodes := item.episodes
		switch item.show.Source {
		case sourceWikidata:
			episodes = []Episode{{Runtime: item.show.Runtime}}
		case sourceAniList:
			episodes = animeEpisodes(item.show)
		}
		card := BuildCard(item.show, episodes)
		source := item.show.Source
		if source == "" {
			source = sourceTVMaze
		}
		var seeds []storage.EpisodeSeed
		if !item.slow {
			seeds = seedsOf(source, item.show, episodes)
		}
		summary := plainText(item.show.Summary)
		saved, err := s.db.SaveCatalog(ctx, storage.Title{
			Source:         source,
			ExternalID:     card.ExternalID,
			Name:           card.Name,
			Year:           card.Year,
			EpisodeCount:   card.EpisodeCount,
			AverageMinutes: card.AverageMinutes,
			Poster:         card.Poster,
			Genres:         item.show.Genres,
			Summary:        summary,
			Rating:         item.show.Rating,
		}, seeds, item.slow)
		if err != nil {
			return nil, apperr.Internal(err)
		}
		card.ID = saved.ID
		card.EpisodeCount = saved.EpisodeCount
		card.AverageMinutes = saved.AverageMinutes
		card.Kind = KindOf(saved.EpisodeCount)
		card.Poster = saved.Poster
		card.Summary = saved.Summary
		if card.Summary == "" {
			card.Summary = summary
		}
		card.Genres = item.show.Genres
		card.Rating = saved.Rating
		card.Assembling = saved.Assembling
		if saved.Assembling || (item.show.WikiTitle != "" && saved.Poster == "") {
			s.enqueue(saved.ID, item.show.WikiTitle)
		}
		cards = append(cards, card)
	}
	return cards, nil
}

type mergedShow struct {
	show     Show
	episodes []Episode
	slow     bool
}

func (s *Service) fetchEpisodes(ctx context.Context, shows []Show) ([][]Episode, []error) {
	episodes := make([][]Episode, len(shows))
	errs := make([]error, len(shows))
	var wg sync.WaitGroup
	sem := make(chan struct{}, 4)
	for i, show := range shows {
		wg.Add(1)
		go func(i, showID int) {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()
			episodes[i], errs[i] = s.client.Episodes(ctx, showID)
		}(i, show.ID)
	}
	wg.Wait()
	return episodes, errs
}

func mergeResults(query string, shows []Show, episodes [][]Episode, errs []error, films, anime []Show) []mergedShow {
	exact := func(show Show) bool {
		return sameName(query, show.Name) || sameName(query, show.Alias)
	}
	others := interleave(freshAnime(anime, shows), films)
	sort.SliceStable(others, func(i, j int) bool { return exact(others[i]) && !exact(others[j]) })
	if len(shows) > 0 && len(others) > 5 {
		others = others[:5]
	}
	others = others[:min(len(others), searchLimit)]
	out := make([]mergedShow, 0, len(shows)+len(others))
	for i, show := range shows {
		if show.Source == "" {
			show.Source = sourceTVMaze
		}
		var eps []Episode
		slow := i < len(errs) && errs[i] != nil
		if !slow && i < len(episodes) {
			eps = episodes[i]
		}
		out = append(out, mergedShow{show: show, episodes: eps, slow: slow})
	}
	sort.SliceStable(out, func(i, j int) bool { return exact(out[i].show) && !exact(out[j].show) })
	out = out[:min(len(out), searchLimit-len(others))]
	for _, show := range others {
		if show.Source == "" {
			show.Source = sourceWikidata
		}
		out = append(out, mergedShow{show: show})
	}
	sort.SliceStable(out, func(i, j int) bool { return exact(out[i].show) && !exact(out[j].show) })
	return out
}

func freshAnime(anime, shows []Show) []Show {
	out := make([]Show, 0, len(anime))
	for _, item := range anime {
		taken := false
		for _, show := range shows {
			sameYear := item.Year > 0 && item.Year == show.Year
			if sameYear && (sameName(item.Name, show.Name) || sameName(item.Alias, show.Name)) {
				taken = true
				break
			}
		}
		if !taken {
			out = append(out, item)
		}
	}
	return out
}

func interleave(a, b []Show) []Show {
	out := make([]Show, 0, len(a)+len(b))
	for i := 0; i < len(a) || i < len(b); i++ {
		if i < len(a) {
			out = append(out, a[i])
		}
		if i < len(b) {
			out = append(out, b[i])
		}
	}
	return out
}

func sameName(a, b string) bool {
	key := func(s string) string {
		var out strings.Builder
		for _, r := range strings.ToLower(s) {
			if unicode.IsLetter(r) || unicode.IsDigit(r) {
				out.WriteRune(r)
			}
		}
		return out.String()
	}
	ka := key(a)
	return ka != "" && ka == key(b)
}

func seedsOf(source string, show Show, episodes []Episode) []storage.EpisodeSeed {
	if source == sourceWikidata {
		runtime := show.Runtime
		if runtime <= 0 {
			runtime = show.AverageRuntime
		}
		return []storage.EpisodeSeed{{SeasonNumber: 1, Number: 1, Name: show.Name, Runtime: runtime}}
	}
	if len(episodes) == 0 {
		return nil
	}
	seeds := make([]storage.EpisodeSeed, len(episodes))
	for i, episode := range episodes {
		season := episode.Season
		number := episode.Number
		if season < 1 {
			season = 1
		}
		if number < 1 {
			number = i + 1
		}
		seeds[i] = storage.EpisodeSeed{SeasonNumber: season, Number: number, Name: episode.Name, Runtime: episode.Runtime, Poster: episode.SeasonPoster}
	}
	return seeds
}

func (s *Service) Detail(ctx context.Context, userID, id int64) (Card, []SeasonCard, error) {
	card, err := s.Get(ctx, id)
	if err != nil {
		return Card{}, nil, err
	}
	title, err := s.db.TitleByID(ctx, id)
	if err != nil {
		return Card{}, nil, apperr.Internal(err)
	}
	if title.OwnerID != 0 && title.OwnerID != userID {
		return Card{}, nil, apperr.TitleNotFound()
	}
	seasons, err := s.db.TitleSeasons(ctx, id, userID)
	if err != nil {
		return Card{}, nil, apperr.Internal(err)
	}
	if title.Source == sourceTVMaze && len(seasons) == 0 {
		card.Assembling = true
		s.enqueue(id, "")
	}
	card.Summary = s.fillSummary(ctx, title, card.Summary)
	seasons = s.fillSeasonArt(ctx, title, seasons)
	out := make([]SeasonCard, len(seasons))
	for i, season := range seasons {
		out[i] = SeasonCard{ID: season.ID, Number: season.Number, Poster: season.Poster, Episodes: make([]EpisodeCard, len(season.Episodes))}
		for j, episode := range season.Episodes {
			out[i].Episodes[j] = EpisodeCard{
				ID: episode.ID, Number: episode.Number, Name: episode.Name, Runtime: episode.Runtime, Watched: episode.Watched,
			}
		}
	}
	return card, out, nil
}

func (s *Service) SetWatched(ctx context.Context, userID, episodeID int64, on bool) error {
	err := s.db.SetWatched(ctx, userID, episodeID, on)
	if errors.Is(err, storage.ErrNotFound) {
		return apperr.NotFound()
	}
	if err != nil {
		return apperr.Internal(err)
	}
	s.afterWatch(ctx, userID, episodeID, on)
	return nil
}

func (s *Service) SetWatchedMany(ctx context.Context, userID int64, episodeIDs []int64, on bool) error {
	return s.SetWatchedAs(ctx, userID, episodeIDs, on, true)
}

func (s *Service) SetWatchedAs(ctx context.Context, userID int64, episodeIDs []int64, on, bulk bool) error {
	if len(episodeIDs) == 0 || len(episodeIDs) > 1000 {
		return apperr.Validation("Pick 1 to 1000 episodes.")
	}
	err := s.db.SetWatchedAs(ctx, userID, episodeIDs, on, bulk)
	if errors.Is(err, storage.ErrNotFound) {
		return apperr.NotFound()
	}
	if err != nil {
		return apperr.Internal(err)
	}
	s.afterWatch(ctx, userID, episodeIDs[len(episodeIDs)-1], on)
	return nil
}

func (s *Service) Get(ctx context.Context, id int64) (Card, error) {
	title, err := s.db.TitleByID(ctx, id)
	if errors.Is(err, storage.ErrNotFound) {
		return Card{}, apperr.TitleNotFound()
	}
	if err != nil {
		return Card{}, apperr.Internal(err)
	}
	return Card{
		ID:             title.ID,
		ExternalID:     title.ExternalID,
		Name:           title.Name,
		Year:           title.Year,
		EpisodeCount:   title.EpisodeCount,
		AverageMinutes: title.AverageMinutes,
		Kind:           KindOf(title.EpisodeCount),
		Poster:         title.Poster,
		Summary:        title.Summary,
		Assembling:     title.Assembling,
	}, nil
}

func (s *Service) AddManual(ctx context.Context, userID int64, name string, year, episodes, average int) (Card, error) {
	name = strings.TrimSpace(name)
	if n := utf8.RuneCountInString(name); n < 2 || n > 120 {
		return Card{}, apperr.Validation("Title: 2 to 120 characters.")
	}
	if year < 1888 || year > 2100 {
		return Card{}, apperr.Validation("Year: from 1888 to 2100.")
	}
	if episodes < 1 || episodes > 500 {
		return Card{}, apperr.Validation("Episodes: from 1 to 500.")
	}
	if average < 1 || average > 1440 {
		return Card{}, apperr.Validation("Episode length: from 1 to 1440 minutes.")
	}
	saved, err := s.db.CreateManual(ctx, userID, storage.Title{
		Name: name, Year: year, EpisodeCount: episodes, AverageMinutes: average, Source: sourceManual,
	})
	if err != nil {
		return Card{}, apperr.Internal(err)
	}
	return cardFrom(saved), nil
}

func (s *Service) FindManual(ctx context.Context, userID int64, query string) ([]Card, error) {
	query = strings.TrimSpace(query)
	if utf8.RuneCountInString(query) < 2 {
		return nil, nil
	}
	return s.manualCards(ctx, userID, query)
}

func (s *Service) OwnedTitles(ctx context.Context, userID int64) ([]Card, error) {
	return s.manualCards(ctx, userID, "")
}

func (s *Service) manualCards(ctx context.Context, userID int64, query string) ([]Card, error) {
	titles, err := s.db.ManualTitles(ctx, userID, query)
	if err != nil {
		return nil, apperr.Internal(err)
	}
	cards := make([]Card, len(titles))
	for i, title := range titles {
		cards[i] = cardFrom(title)
	}
	return cards, nil
}

func MergeCards(owned, found []Card) []Card {
	out := make([]Card, 0, len(owned)+len(found))
	seen := map[int64]bool{}
	for _, list := range [][]Card{owned, found} {
		for _, card := range list {
			if card.ID == 0 || seen[card.ID] {
				continue
			}
			seen[card.ID] = true
			out = append(out, card)
			if len(out) == searchLimit {
				return out
			}
		}
	}
	return out
}

func cardFrom(title storage.Title) Card {
	return Card{
		ID:             title.ID,
		ExternalID:     title.ExternalID,
		Name:           title.Name,
		Year:           title.Year,
		EpisodeCount:   title.EpisodeCount,
		AverageMinutes: title.AverageMinutes,
		Kind:           KindOf(title.EpisodeCount),
		Poster:         title.Poster,
		Summary:        title.Summary,
		Assembling:     title.Assembling,
		Rating:         title.Rating,
	}
}

var markup = regexp.MustCompile(`(?s)<[^>]*>`)

func plainText(raw string) string {
	raw = strings.NewReplacer(
		"<br>", " ", "<br/>", " ", "<br />", " ", "</p>", " ", "</div>", " ",
		"<i>", "", "</i>", "", "<b>", "", "</b>", "", "<em>", "", "</em>", "", "<strong>", "", "</strong>", "",
	).Replace(raw)
	raw = markup.ReplaceAllString(raw, " ")
	raw = html.UnescapeString(raw)
	raw = strings.Join(strings.Fields(raw), " ")
	if utf8.RuneCountInString(raw) > 700 {
		raw = string([]rune(raw)[:699]) + "…"
	}
	return raw
}

type seasonArt interface {
	SeasonPosters(ctx context.Context, showID int) (map[int]string, error)
}

type showText interface {
	ShowSummary(ctx context.Context, showID int) (string, error)
}

func (s *Service) fillSummary(ctx context.Context, title storage.Title, summary string) string {
	if summary != "" || title.Source != sourceTVMaze || title.ExternalID <= 0 {
		return summary
	}
	text, ok := s.client.(showText)
	if !ok {
		return summary
	}
	textCtx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()
	got, err := text.ShowSummary(textCtx, title.ExternalID)
	if err != nil || got == "" {
		return summary
	}
	if err := s.db.SetSummary(ctx, title.ID, got); err != nil {
		return summary
	}
	return got
}

func (s *Service) fillSeasonArt(ctx context.Context, title storage.Title, seasons []storage.SeasonRow) []storage.SeasonRow {
	art, ok := s.client.(seasonArt)
	if !ok || title.Source != sourceTVMaze || title.ExternalID <= 0 {
		return seasons
	}
	missing := false
	for _, season := range seasons {
		if season.Poster == "" {
			missing = true
			break
		}
	}
	if !missing {
		return seasons
	}
	artCtx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()
	posters, err := art.SeasonPosters(artCtx, title.ExternalID)
	if err != nil || len(posters) == 0 {
		return seasons
	}
	for i, season := range seasons {
		if season.Poster != "" {
			continue
		}
		poster := posters[season.Number]
		if poster == "" {
			continue
		}
		if err := s.db.SetSeasonPoster(ctx, season.ID, poster); err != nil {
			continue
		}
		seasons[i].Poster = poster
	}
	return seasons
}

func meanRuntime(episodes []Episode) int {
	sum, n := 0, 0
	for _, episode := range episodes {
		if episode.Runtime <= 0 {
			continue
		}
		sum += episode.Runtime
		n++
	}
	if n == 0 {
		return 0
	}
	return sum / n
}
