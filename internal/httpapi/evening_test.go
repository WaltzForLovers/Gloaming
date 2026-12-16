package httpapi

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"strconv"
	"testing"

	"github.com/WaltzForLovers/Gloaming/internal/auth"
	"github.com/WaltzForLovers/Gloaming/internal/catalog"
	"github.com/WaltzForLovers/Gloaming/internal/queue"
	"github.com/WaltzForLovers/Gloaming/internal/storage"
)

func TestEveningPlanWeekAndSitting(t *testing.T) {
	db := storage.OpenTest(t)
	srv := httptest.NewServer(New(auth.New(db), catalog.New(db, catalog.NewHTTPClient("http://127.0.0.1:1")), queue.New(db), io.Discard, nil))
	defer srv.Close()
	jar, _ := cookiejar.New(nil)
	client := &http.Client{Jar: jar}
	post(t, client, srv.URL+"/api/register", `{"username":"ann","password":"password1","email":"ann@example.com"}`)
	if status, _ := post(t, client, srv.URL+"/api/login", `{"username":"ann","password":"password1"}`); status != http.StatusOK {
		t.Fatalf("login %d", status)
	}
	ctx := context.Background()
	show, err := db.UpsertTitle(ctx, storage.Title{ExternalID: 11, Name: "Show", Year: 2020, EpisodeCount: 3, AverageMinutes: 50})
	if err != nil {
		t.Fatal(err)
	}
	if err := db.ReplaceEpisodes(ctx, show.ID, []storage.EpisodeSeed{
		{SeasonNumber: 1, Number: 1, Name: "One", Runtime: 51},
		{SeasonNumber: 1, Number: 2, Name: "Two", Runtime: 60},
		{SeasonNumber: 1, Number: 3, Name: "Three", Runtime: 55},
	}); err != nil {
		t.Fatal(err)
	}
	short, err := db.UpsertTitle(ctx, storage.Title{ExternalID: 12, Name: "Short", Year: 2021, EpisodeCount: 2, AverageMinutes: 22})
	if err != nil {
		t.Fatal(err)
	}
	if err := db.ReplaceEpisodes(ctx, short.ID, []storage.EpisodeSeed{{SeasonNumber: 1, Number: 1, Name: "Pilot", Runtime: 22}, {SeasonNumber: 1, Number: 2, Name: "Next", Runtime: 22}}); err != nil {
		t.Fatal(err)
	}
	for _, id := range []int64{show.ID, short.ID} {
		if status, body := post(t, client, srv.URL+"/api/queue", `{"titleId":`+strconv.FormatInt(id, 10)+`}`); status != http.StatusCreated {
			t.Fatalf("queue %d %s", status, body)
		}
	}

	var planned struct {
		Evening struct {
			Picks []struct {
				EpisodeID int64 `json:"episodeId"`
				Number    int
				Name      string
				Start     int
			}
			Left     int
			Extra    int
			Overflow *struct{ Number int }
			Fillers  []struct{ Title, Name string }
		}
	}
	status, body := post(t, client, srv.URL+"/api/plan", `{"hours":1,"minutes":30}`)
	if status != http.StatusOK || json.Unmarshal([]byte(body), &planned) != nil {
		t.Fatalf("plan %d %s", status, body)
	}
	e := planned.Evening
	if len(e.Picks) != 1 || e.Picks[0].Name != "One" || e.Left != 39 || e.Overflow == nil || e.Overflow.Number != 2 || e.Extra != 21 || len(e.Fillers) != 1 || e.Fillers[0].Name != "Pilot" {
		t.Fatalf("evening %s", body)
	}

	status, body = do(t, client, http.MethodPatch, srv.URL+"/api/rhythm", `{"dailyMinutes":120}`)
	if status != http.StatusOK {
		t.Fatalf("rhythm %d %s", status, body)
	}
	var week struct {
		Daily int
		Days  []struct {
			Offset, Minutes int
			Picks           []struct{ Name string }
		}
	}
	status, body = get(t, client, srv.URL+"/api/week")
	if status != http.StatusOK || json.Unmarshal([]byte(body), &week) != nil || week.Daily != 120 || len(week.Days) != 7 {
		t.Fatalf("week %d %s", status, body)
	}
	if week.Days[0].Minutes != 111 || week.Days[1].Minutes != 99 || len(week.Days[1].Picks) != 3 || week.Days[2].Minutes != 0 {
		t.Fatalf("week days %s", body)
	}

	ids := `[` + strconv.FormatInt(e.Picks[0].EpisodeID, 10) + `,` + strconv.FormatInt(e.Picks[0].EpisodeID+1, 10) + `]`
	if status, _ := post(t, client, srv.URL+"/api/episodes/watched", `{"ids":`+ids+`,"watched":true,"sitting":true}`); status != http.StatusNoContent {
		t.Fatalf("sitting %d", status)
	}
	var summary struct{ Today, CaughtUp int }
	status, body = get(t, client, srv.URL+"/api/stats")
	if status != http.StatusOK || json.Unmarshal([]byte(body), &summary) != nil || summary.Today != 111 || summary.CaughtUp != 0 {
		t.Fatalf("stats after sitting %s", body)
	}

	status, body = do(t, client, http.MethodPatch, srv.URL+"/api/rhythm", `{"dailyMinutes":60}`)
	var rhythm struct{ CurrentOffset, QueueOffset int }
	if status != http.StatusOK || json.Unmarshal([]byte(body), &rhythm) != nil || rhythm.CurrentOffset != 0 || rhythm.QueueOffset != 1 {
		t.Fatalf("rhythm packs complete episodes into each day: %d %s", status, body)
	}

	seasons, err := db.TitleSeasons(ctx, show.ID, 0)
	if err != nil {
		t.Fatal(err)
	}
	finalID := strconv.FormatInt(seasons[0].Episodes[2].ID, 10)
	if status, body := post(t, client, srv.URL+"/api/episodes/watched", `{"ids":[`+finalID+`],"watched":true}`); status != http.StatusNoContent {
		t.Fatalf("catching up with one episode left: %d %s", status, body)
	}
	status, body = get(t, client, srv.URL+"/api/stats")
	if status != http.StatusOK || json.Unmarshal([]byte(body), &summary) != nil || summary.Today != 111 || summary.CaughtUp != 55 {
		t.Fatalf("stats after catching up with one episode left: %d %s", status, body)
	}
}
