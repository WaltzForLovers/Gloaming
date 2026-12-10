package catalog

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestWikidataFilmsByGenre(t *testing.T) {
	wiki := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch {
		case r.URL.Path == "/sparql":
			if !strings.Contains(r.URL.Query().Get("query"), "wd:Q959790") {
				t.Errorf("query %q", r.URL.Query().Get("query"))
			}
			w.Write([]byte(`{"results":{"bindings":[{"film":{"value":"http://www.wikidata.org/entity/Q47703"}}]}}`))
		case r.URL.Path == "/w/api.php" && r.URL.Query().Get("ids") == "Q47703":
			w.Write([]byte(`{"entities":{"Q47703":{
				"labels":{"en":{"value":"The Godfather"}},
				"sitelinks":{"enwiki":{"title":"The Godfather"}},
				"claims":{"P31":[{"mainsnak":{"datavalue":{"value":{"id":"Q11424"}}}}],
					"P577":[{"mainsnak":{"datavalue":{"value":{"time":"+1972-03-15T00:00:00Z"}}}}],
					"P2047":[{"mainsnak":{"datavalue":{"value":{"amount":"+175","unit":"http://www.wikidata.org/entity/Q7727"}}}}]}
			}}}`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer wiki.Close()
	pages := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"thumbnail":{"source":"https://img.example/godfather.jpg"}}`))
	}))
	defer pages.Close()

	client := NewWikidata(wiki.URL, pages.URL)
	films, err := client.FilmsByGenre(context.Background(), "Crime", 10)
	if err != nil || len(films) != 1 {
		t.Fatalf("%+v %v", films, err)
	}
	film := films[0]
	if film.Name != "The Godfather" || film.Year != 1972 || film.Runtime != 175 || film.Poster != "https://img.example/godfather.jpg" || len(film.Genres) != 1 || film.Genres[0] != "Crime" {
		t.Fatalf("%+v", film)
	}
	if none, err := client.FilmsByGenre(context.Background(), "Anime", 10); err != nil || none != nil {
		t.Fatalf("anime films: %+v %v", none, err)
	}
}

func TestArticleName(t *testing.T) {
	for in, want := range map[string]string{"Thor (film)": "Thor", "Dune (2021 film)": "Dune", "Heat": "Heat", "": ""} {
		if got := articleName(in); got != want {
			t.Fatalf("%q: %q", in, got)
		}
	}
}

func TestAniListAnimeByGenre(t *testing.T) {
	var genres []any
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Variables map[string]any `json:"variables"`
		}
		json.NewDecoder(r.Body).Decode(&req)
		genres = append(genres, req.Variables["genre"])
		w.Write([]byte(`{"data":{"Page":{"media":[
			{"id":1,"format":"TV","episodes":12,"duration":24,"startDate":{"year":2020},
			 "title":{"romaji":"Uchuu","english":"Space"},"coverImage":{"large":"https://img.example/s.jpg"},"genres":["Sci-Fi"]}
		]}}}`))
	}))
	defer server.Close()

	client := NewAniList(server.URL)
	shows, err := client.AnimeByGenre(context.Background(), "Science-Fiction", 5)
	if err != nil || len(shows) != 1 || shows[0].Name != "Space" {
		t.Fatalf("%+v %v", shows, err)
	}
	if _, err := client.AnimeByGenre(context.Background(), "Anime", 5); err != nil {
		t.Fatal(err)
	}
	if none, err := client.AnimeByGenre(context.Background(), "Crime", 5); err != nil || none != nil {
		t.Fatalf("crime: %+v %v", none, err)
	}
	if len(genres) != 2 || genres[0] != "Sci-Fi" || genres[1] != nil {
		t.Fatalf("genres sent %v", genres)
	}
}
