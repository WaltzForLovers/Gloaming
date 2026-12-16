package httpapi

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"

	"github.com/WaltzForLovers/Gloaming/internal/auth"
	"github.com/WaltzForLovers/Gloaming/internal/catalog"
	"github.com/WaltzForLovers/Gloaming/internal/queue"
	"github.com/WaltzForLovers/Gloaming/internal/storage"
)

func TestProfileFlow(t *testing.T) {
	db := storage.OpenTest(t)
	srv := httptest.NewServer(New(auth.New(db), catalog.New(db, catalog.NewHTTPClient("http://127.0.0.1:1")), queue.New(db), io.Discard, nil))
	defer srv.Close()
	client := func() *http.Client {
		jar, _ := cookiejar.New(nil)
		return &http.Client{Jar: jar}
	}
	ann := client()
	if status, body := post(t, ann, srv.URL+"/api/register", `{"username":"ann","password":"password1","email":"ann@example.com"}`); status != http.StatusCreated {
		t.Fatalf("register %d %s", status, body)
	}
	if status, _ := post(t, ann, srv.URL+"/api/login", `{"username":"ann","password":"password1"}`); status != http.StatusOK {
		t.Fatalf("login %d", status)
	}

	ctx := context.Background()
	title, err := db.UpsertTitle(ctx, storage.Title{ExternalID: 5, Name: "Show", Year: 2020, EpisodeCount: 3, AverageMinutes: 30, Genres: []string{"Drama"}})
	if err != nil {
		t.Fatal(err)
	}
	if err := db.ReplaceEpisodes(ctx, title.ID, []storage.EpisodeSeed{
		{SeasonNumber: 1, Number: 1, Name: "Pilot", Runtime: 45},
		{SeasonNumber: 1, Number: 2, Name: "Two", Runtime: 45},
		{SeasonNumber: 1, Number: 3, Name: "Three", Runtime: 45},
	}); err != nil {
		t.Fatal(err)
	}
	seasons, _ := db.TitleSeasons(ctx, title.ID, 0)
	eps := seasons[0].Episodes
	if status, _ := post(t, ann, srv.URL+"/api/episodes/"+strconv.FormatInt(eps[0].ID, 10), `{"watched":true}`); status != http.StatusNoContent {
		t.Fatalf("mark %d", status)
	}
	if status, _ := post(t, ann, srv.URL+"/api/episodes/watched", `{"ids":[`+strconv.FormatInt(eps[1].ID, 10)+`,`+strconv.FormatInt(eps[2].ID, 10)+`],"watched":true}`); status != http.StatusNoContent {
		t.Fatalf("mark many %d", status)
	}

	var summary struct {
		Today, CaughtUp, Episodes, Seasons, TotalMinutes int
		Genres                                           []struct{ Name string }
	}
	status, body := get(t, ann, srv.URL+"/api/stats?tz=Europe/Samara")
	if status != http.StatusOK || json.Unmarshal([]byte(body), &summary) != nil {
		t.Fatalf("stats %d %s", status, body)
	}
	if summary.Today != 45 || summary.CaughtUp != 90 || summary.Episodes != 3 || summary.Seasons != 1 || summary.TotalMinutes != 135 || summary.Genres[0].Name != "Drama" {
		t.Fatalf("stats %+v", summary)
	}

	var history struct {
		Recent []struct {
			IDs     []int64 `json:"ids"`
			Batch   bool
			Episode int
		}
		Completed []struct{ Name string }
	}
	status, body = get(t, ann, srv.URL+"/api/history")
	if status != http.StatusOK || json.Unmarshal([]byte(body), &history) != nil {
		t.Fatalf("history %d %s", status, body)
	}
	if len(history.Recent) != 2 || !history.Recent[0].Batch || len(history.Recent[0].IDs) != 2 || history.Recent[1].Episode != 1 || len(history.Completed) != 1 {
		t.Fatalf("history %s", body)
	}

	if status, body := do(t, ann, http.MethodPatch, srv.URL+"/api/profile/name", `{"name":"  Ann   Lee "}`); status != http.StatusOK || !strings.Contains(body, `"Ann Lee"`) {
		t.Fatalf("name %d %s", status, body)
	}
	if status, body := get(t, ann, srv.URL+"/api/me"); status != http.StatusOK || !strings.Contains(body, `"name":"Ann Lee"`) || !strings.Contains(body, `"username":"ann"`) {
		t.Fatalf("me %d %s", status, body)
	}
	if status, _ := do(t, ann, http.MethodPatch, srv.URL+"/api/profile/name", `{"name":"`+strings.Repeat("a", 41)+`"}`); status != http.StatusBadRequest {
		t.Fatalf("long name %d", status)
	}

	phone := client()
	if status, _ := post(t, phone, srv.URL+"/api/login", `{"username":"ann","password":"password1"}`); status != http.StatusOK {
		t.Fatalf("second login %d", status)
	}
	var list struct {
		Sessions []struct {
			ID      string
			Current bool
		}
	}
	status, body = get(t, ann, srv.URL+"/api/sessions")
	if status != http.StatusOK || json.Unmarshal([]byte(body), &list) != nil || len(list.Sessions) != 2 {
		t.Fatalf("sessions %d %s", status, body)
	}
	other := list.Sessions[0]
	if other.Current {
		other = list.Sessions[1]
	}
	if status, _ := do(t, ann, http.MethodDelete, srv.URL+"/api/sessions/"+other.ID, ""); status != http.StatusNoContent {
		t.Fatalf("sign out other %d", status)
	}
	if status, _ := get(t, phone, srv.URL+"/api/me"); status != http.StatusUnauthorized {
		t.Fatalf("phone still signed in: %d", status)
	}

	if status, _ := post(t, ann, srv.URL+"/api/password/change", `{"current":"wrong-pass1","password":"better-pass2"}`); status != http.StatusBadRequest {
		t.Fatalf("wrong current %d", status)
	}
	if status, _ := post(t, ann, srv.URL+"/api/password/change", `{"current":"password1","password":"weakpassword"}`); status != http.StatusBadRequest {
		t.Fatalf("weak new %d", status)
	}
	if status, _ := post(t, phone, srv.URL+"/api/login", `{"username":"ann","password":"password1"}`); status != http.StatusOK {
		t.Fatalf("sign in again on second device: %d", status)
	}
	if status, body := post(t, ann, srv.URL+"/api/password/change", `{"current":"password1","password":"better-pass2"}`); status != http.StatusNoContent {
		t.Fatalf("change %d %s", status, body)
	}
	if status, _ := get(t, ann, srv.URL+"/api/me"); status != http.StatusOK {
		t.Fatalf("current session dropped: %d", status)
	}
	if status, _ := get(t, phone, srv.URL+"/api/me"); status != http.StatusUnauthorized {
		t.Fatalf("second device still signed in after password change: %d", status)
	}
	if status, _ := post(t, client(), srv.URL+"/api/login", `{"username":"ann","password":"password1"}`); status != http.StatusUnauthorized {
		t.Fatalf("old password still works: %d", status)
	}

	if status, body := post(t, ann, srv.URL+"/api/titles", `{"name":"Private film","year":2024,"episodeCount":1,"averageMinutes":90}`); status != http.StatusCreated {
		t.Fatalf("create manual title %d %s", status, body)
	}
	resp, err := ann.Get(srv.URL + "/api/export")
	if err != nil {
		t.Fatal(err)
	}
	exported, _ := io.ReadAll(resp.Body)
	resp.Body.Close()
	if resp.StatusCode != http.StatusOK || !strings.Contains(resp.Header.Get("Content-Disposition"), "gloaming-ann.json") || !strings.Contains(string(exported), `"episodeName": "Pilot"`) || !strings.Contains(string(exported), `"name": "Private film"`) || resp.Header.Get("Cache-Control") != "no-store" {
		t.Fatalf("export %d %s", resp.StatusCode, exported)
	}

	if status, _ := do(t, ann, http.MethodDelete, srv.URL+"/api/me", `{"password":"password1"}`); status != http.StatusBadRequest {
		t.Fatalf("delete with wrong password %d", status)
	}
	if status, _ := do(t, ann, http.MethodDelete, srv.URL+"/api/me", `{"password":"better-pass2"}`); status != http.StatusNoContent {
		t.Fatalf("delete %d", status)
	}
	if status, _ := post(t, client(), srv.URL+"/api/login", `{"username":"ann","password":"better-pass2"}`); status != http.StatusUnauthorized {
		t.Fatalf("deleted account signs in: %d", status)
	}
}

func TestDeviceOf(t *testing.T) {
	cases := map[string]string{
		"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15": "Safari on macOS",
		"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0": "Edge on Windows",
		"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1":          "Safari on iPhone",
		"Mozilla/5.0 (Macintosh; Intel Mac OS X 14.0; rv:133.0) Gecko/20100101 Firefox/133.0":                                   "Firefox on macOS",
		"Go-http-client/1.1": "",
	}
	for agent, want := range cases {
		if got := deviceOf(agent); got != want {
			t.Fatalf("%q: %q", agent, got)
		}
	}
}
