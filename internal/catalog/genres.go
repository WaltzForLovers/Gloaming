package catalog

import (
	"context"
	"log"
	"slices"
	"sync"
	"time"

	"github.com/WaltzForLovers/Gloaming/internal/storage"
)

var Genres = []string{"Drama", "Comedy", "Action", "Adventure", "Crime", "Mystery", "Thriller", "Romance", "Fantasy", "Science-Fiction", "Horror", "Anime"}

const (
	genreFilms   = 24
	genreAnime   = 20
	genreTTL     = 24 * time.Hour
	retryShelf   = 2 * time.Minute
	seededShows  = 1500
	seedPages    = 400
	seedInterval = 600 * time.Millisecond
)

type filmsByGenre interface {
	FilmsByGenre(ctx context.Context, genre string, limit int) ([]Show, error)
}

type animeByGenre interface {
	AnimeByGenre(ctx context.Context, genre string, limit int) ([]Show, error)
}

type showPager interface {
	ShowPage(ctx context.Context, page int) ([]Show, bool, error)
}

type genreShelf struct {
	films  []Card
	anime  []Card
	at     time.Time
	failed bool
}

type genreCache struct {
	mu      sync.Mutex
	shelves map[string]genreShelf
	loading map[string]chan struct{}
}

var shelves = &genreCache{shelves: map[string]genreShelf{}, loading: map[string]chan struct{}{}}

func (s *Service) GenrePicks(ctx context.Context, userID int64, genre string, limit int) ([]Card, error) {
	shelf := s.genreShelf(ctx, genre)
	queued, err := s.db.QueuedTitleIDs(ctx, userID)
	if err != nil {
		return nil, err
	}
	saved, err := s.db.TitlesByGenre(ctx, userID, genre, limit*2)
	if err != nil {
		return nil, err
	}
	var series, films, anime []Card
	for _, title := range saved {
		card := cardFrom(title)
		card.Genres = title.Genres
		switch {
		case title.Source == sourceTVMaze && title.EpisodeCount != 1:
			series = append(series, card)
		case title.Source == sourceAniList && len(shelf.anime) == 0:
			anime = append(anime, card)
		case title.Source == sourceWikidata && len(shelf.films) == 0:
			films = append(films, card)
		}
	}
	if len(shelf.films) > 0 {
		films = shelf.films
	}
	if len(shelf.anime) > 0 {
		anime = shelf.anime
	}
	if genre == "Anime" {
		films, series = nil, nil
	}
	seen := map[int64]bool{}
	cards := make([]Card, 0, limit)
	take := func(list *[]Card) {
		for len(*list) > 0 {
			card := (*list)[0]
			*list = (*list)[1:]
			if card.ID == 0 || queued[card.ID] || seen[card.ID] || card.Poster == "" {
				continue
			}
			seen[card.ID] = true
			card.Reason = "Popular in " + genre
			cards = append(cards, card)
			return
		}
	}
	for len(cards) < limit && len(films)+len(series)+len(anime) > 0 {
		before := len(cards)
		take(&films)
		take(&series)
		take(&anime)
		if len(cards) == before && len(films)+len(series)+len(anime) == 0 {
			break
		}
	}
	return cards, nil
}

func (s *Service) genreShelf(ctx context.Context, genre string) genreShelf {
	shelves.mu.Lock()
	shelf, ok := shelves.shelves[genre]
	if ok && time.Since(shelf.at) < genreTTL {
		shelves.mu.Unlock()
		return shelf
	}
	wait, busy := shelves.loading[genre]
	if !busy {
		wait = make(chan struct{})
		shelves.loading[genre] = wait
	}
	shelves.mu.Unlock()
	if busy {
		select {
		case <-wait:
		case <-ctx.Done():
		}
		shelves.mu.Lock()
		defer shelves.mu.Unlock()
		return shelves.shelves[genre]
	}
	fresh := s.loadShelf(genre)
	shelves.mu.Lock()
	if fresh.failed {
		fresh.at = time.Now().Add(retryShelf - genreTTL)
	}
	if len(fresh.films)+len(fresh.anime) > 0 || !ok {
		shelves.shelves[genre] = fresh
	}
	delete(shelves.loading, genre)
	close(wait)
	shelf = shelves.shelves[genre]
	shelves.mu.Unlock()
	return shelf
}

func (s *Service) loadShelf(genre string) genreShelf {
	ctx, cancel := context.WithTimeout(context.Background(), 40*time.Second)
	defer cancel()
	shelf := genreShelf{at: time.Now()}
	var wg sync.WaitGroup
	var films, anime []Show
	var filmsFailed, animeFailed bool
	if source, ok := s.films.(filmsByGenre); ok && genre != "Anime" {
		wg.Add(1)
		go func() {
			defer wg.Done()
			found, err := source.FilmsByGenre(ctx, genre, genreFilms)
			if err != nil {
				log.Printf("films %s: %v", genre, err)
				filmsFailed = true
			}
			films = found
		}()
	}
	if source, ok := s.anime.(animeByGenre); ok {
		wg.Add(1)
		go func() {
			defer wg.Done()
			found, err := source.AnimeByGenre(ctx, genre, genreAnime)
			if err != nil {
				log.Printf("anime %s: %v", genre, err)
				animeFailed = true
			}
			anime = found
		}()
	}
	wg.Wait()
	shelf.failed = filmsFailed || animeFailed
	shelf.films = s.storeShows(ctx, films)
	shelf.anime = s.storeShows(ctx, anime)
	return shelf
}

func (s *Service) storeShows(ctx context.Context, shows []Show) []Card {
	cards := make([]Card, 0, len(shows))
	for _, show := range shows {
		card, err := s.storeShow(ctx, show)
		if err != nil {
			continue
		}
		cards = append(cards, card)
	}
	return cards
}

func (s *Service) storeShow(ctx context.Context, show Show) (Card, error) {
	if show.Source == sourceWikidata {
		if known, err := s.db.KnownGenres(ctx, show.Source, show.ID); err == nil {
			for _, genre := range known {
				if !slices.Contains(show.Genres, genre) {
					show.Genres = append(show.Genres, genre)
				}
			}
		}
	}
	var episodes []Episode
	switch show.Source {
	case sourceWikidata:
		episodes = []Episode{{Runtime: show.Runtime}}
	case sourceAniList:
		episodes = animeEpisodes(show)
	}
	built := BuildCard(show, episodes)
	seeds := seedsOf(show.Source, show, episodes)
	saved, err := s.db.SaveCatalog(ctx, storage.Title{
		Source:         show.Source,
		ExternalID:     show.ID,
		Name:           built.Name,
		Year:           built.Year,
		EpisodeCount:   built.EpisodeCount,
		AverageMinutes: built.AverageMinutes,
		Poster:         built.Poster,
		Genres:         show.Genres,
		Summary:        plainText(show.Summary),
		Rating:         show.Rating,
	}, seeds, len(seeds) == 0)
	if err != nil {
		return Card{}, err
	}
	if show.WikiTitle != "" && saved.Poster == "" {
		s.enqueue(saved.ID, show.WikiTitle)
	}
	card := cardFrom(saved)
	card.Genres = show.Genres
	return card, nil
}

func (s *Service) WarmGenres(ctx context.Context) {
	for _, genre := range Genres {
		if ctx.Err() != nil {
			return
		}
		s.genreShelf(ctx, genre)
		time.Sleep(3 * time.Second)
	}
}

func (s *Service) SeedShows(ctx context.Context) {
	pager, ok := s.client.(showPager)
	if !ok {
		return
	}
	count, err := s.db.CountSource(ctx, sourceTVMaze)
	if err != nil || count >= seededShows {
		return
	}
	saved := 0
	for page := 0; page < seedPages; page++ {
		if ctx.Err() != nil {
			return
		}
		shows, done, err := pager.ShowPage(ctx, page)
		if err != nil {
			log.Printf("seed shows page %d: %v", page, err)
			time.Sleep(5 * time.Second)
			continue
		}
		if done {
			break
		}
		for _, show := range shows {
			if _, err := s.storeShow(ctx, show); err == nil {
				saved++
			}
		}
		time.Sleep(seedInterval)
	}
	log.Printf("seeded %d popular shows", saved)
}
