package httpapi

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"mime"
	"net/http"
	"sort"
	"strings"
	"time"

	"github.com/WaltzForLovers/Gloaming/internal/apperr"
	"github.com/WaltzForLovers/Gloaming/internal/stats"
	"github.com/WaltzForLovers/Gloaming/internal/storage"
)

const (
	recentLimit = 10
	batchGap    = 2 * time.Minute
	sittingGap  = 3 * time.Hour
)

func (s *server) profile(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	account, err := s.auth.Account(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"login":     account.Username,
		"name":      account.DisplayName,
		"email":     account.Email,
		"createdAt": account.Created.UTC().Format(time.RFC3339),
	})
}

func (s *server) setName(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	var body struct {
		Name string `json:"name"`
	}
	if err := readJSON(w, r, &body); err != nil {
		s.writeErr(w, err)
		return
	}
	name, err := s.auth.SetName(r.Context(), user.ID, body.Name)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"name": name})
}

func (s *server) changePassword(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	var body struct {
		Current  string `json:"current"`
		Password string `json:"password"`
	}
	if err := readJSON(w, r, &body); err != nil {
		s.writeErr(w, err)
		return
	}
	if err := s.auth.ChangePassword(r.Context(), user.ID, sessionToken(r), body.Current, body.Password); err != nil {
		s.writeErr(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) userStats(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	log, err := s.catalog.WatchLog(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	finished, err := s.catalog.Finished(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	items, rhythm, err := s.queueView(r, user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	seasons := 0
	for _, f := range finished {
		if !f.Film {
			seasons++
		}
	}
	writeJSON(w, http.StatusOK, stats.Build(stats.Input{
		Watches:      log,
		Seasons:      seasons,
		Daily:        rhythm.DailyMinutes,
		Schedule:     &rhythm.Schedule,
		QueueMinutes: rhythm.QueueMinutes,
		Queue:        planItems(items),
		Now:          time.Now(),
		Loc:          zoneOf(r),
	}))
}

func (s *server) history(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	log, err := s.catalog.WatchLog(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	finished, err := s.catalog.Finished(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	done := make([]map[string]any, 0, len(finished))
	for _, f := range finished {
		item := map[string]any{
			"titleId": f.TitleID, "name": f.TitleName, "poster": f.Poster, "film": f.Film,
			"episodes": f.Episodes, "minutes": f.Minutes,
		}
		if f.SeasonCount > 1 {
			item["season"] = f.SeasonNumber
		}
		if f.At.Year() > 1970 {
			item["at"] = f.At.UTC().Format(time.RFC3339)
		}
		done = append(done, item)
	}
	writeJSON(w, http.StatusOK, map[string]any{"recent": recentOf(log), "completed": done})
}

func recentOf(log []storage.Watch) []map[string]any {
	out := []map[string]any{}
	for i := 0; i < len(log) && len(out) < recentLimit; i++ {
		w := log[i]
		if !w.Dated {
			break
		}
		ids := []int64{w.EpisodeID}
		numbers := []int{w.EpisodeNumber}
		minutes := w.Minutes
		gap := batchGap
		if !w.Bulk {
			gap = sittingGap
		}
		for i+1 < len(log) {
			next := log[i+1]
			if !next.Dated || next.Bulk != w.Bulk || next.TitleID != w.TitleID || next.SeasonNumber != w.SeasonNumber || log[i].At.Sub(next.At) > gap {
				break
			}
			ids = append(ids, next.EpisodeID)
			numbers = append(numbers, next.EpisodeNumber)
			minutes += next.Minutes
			i++
		}
		item := map[string]any{
			"ids": ids, "titleId": w.TitleID, "name": w.TitleName, "poster": w.Poster, "film": w.Film,
			"minutes": minutes, "at": w.At.UTC().Format(time.RFC3339), "batch": w.Bulk,
		}
		if w.SeasonCount > 1 {
			item["season"] = w.SeasonNumber
		}
		if !w.Film && len(ids) == 1 {
			item["episode"] = w.EpisodeNumber
			item["episodeName"] = w.EpisodeName
		}
		if !w.Film && len(ids) > 1 {
			sort.Ints(numbers)
			item["episodes"] = numbers
		}
		out = append(out, item)
	}
	return out
}

func (s *server) sessions(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	list, err := s.auth.Sessions(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	current := sessionToken(r)
	out := make([]map[string]any, 0, len(list))
	for _, session := range list {
		device := session.Device
		if device == "" {
			device = "Unknown device"
		}
		out = append(out, map[string]any{
			"id": sessionKey(session.Token), "device": device, "current": session.Token == current,
			"createdAt": session.Created.UTC().Format(time.RFC3339),
		})
	}
	writeJSON(w, http.StatusOK, map[string]any{"sessions": out})
}

func (s *server) signOutOthers(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	if err := s.auth.SignOutOthers(r.Context(), user.ID, sessionToken(r)); err != nil {
		s.writeErr(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) signOutSession(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	list, err := s.auth.Sessions(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	key := r.PathValue("key")
	for _, session := range list {
		if sessionKey(session.Token) != key {
			continue
		}
		if session.Token == sessionToken(r) {
			s.writeErr(w, apperr.Validation("Use Sign out for this device."))
			return
		}
		if err := s.auth.Logout(r.Context(), session.Token); err != nil {
			s.writeErr(w, err)
			return
		}
		w.WriteHeader(http.StatusNoContent)
		return
	}
	s.writeErr(w, apperr.NotFound())
}

func (s *server) export(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	account, err := s.auth.Account(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	items, rhythm, err := s.queueView(r, user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	log, err := s.catalog.WatchLog(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	manual, err := s.catalog.OwnedTitles(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	queued := make([]map[string]any, 0, len(items))
	for _, item := range items {
		queued = append(queued, map[string]any{
			"position": item.Position, "titleId": item.TitleID, "title": item.Name, "season": item.SeasonNumber,
			"episodesLeft": item.RemainingEpisodes, "minutesLeft": item.RemainingMinutes,
		})
	}
	watched := make([]map[string]any, 0, len(log))
	for _, entry := range log {
		row := map[string]any{"titleId": entry.TitleID, "caughtUp": entry.Bulk, "title": entry.TitleName, "season": entry.SeasonNumber, "episode": entry.EpisodeNumber, "episodeName": entry.EpisodeName, "minutes": entry.Minutes}
		if entry.Dated {
			row["watchedAt"] = entry.At.UTC().Format(time.RFC3339)
		}
		watched = append(watched, row)
	}
	body, err := json.MarshalIndent(map[string]any{
		"exportedAt":    time.Now().UTC().Format(time.RFC3339),
		"account":       map[string]any{"login": account.Username, "name": account.DisplayName, "email": account.Email, "createdAt": account.Created.UTC().Format(time.RFC3339)},
		"minutesADay":   rhythm.DailyMinutes,
		"weeklyMinutes": rhythm.Schedule.Minutes,
		"queue":         queued,
		"watched":       watched,
		"manualTitles":  cardsJSON(manual),
	}, "", "  ")
	if err != nil {
		s.writeErr(w, apperr.Internal(err))
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Disposition", mime.FormatMediaType("attachment", map[string]string{"filename": "gloaming-" + account.Username + ".json"}))
	w.WriteHeader(http.StatusOK)
	w.Write(body)
}

func (s *server) deleteAccount(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	var body struct {
		Password string `json:"password"`
	}
	if err := readJSON(w, r, &body); err != nil {
		s.writeErr(w, err)
		return
	}
	if err := s.auth.DeleteAccount(r.Context(), user.ID, body.Password); err != nil {
		s.writeErr(w, err)
		return
	}
	s.picksFull.Delete(user.ID)
	http.SetCookie(w, sessionCookieOf(r, "", -1))
	w.WriteHeader(http.StatusNoContent)
}

func sessionToken(r *http.Request) string {
	if cookie, err := r.Cookie(sessionCookie); err == nil {
		return cookie.Value
	}
	return ""
}

func sessionKey(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:6])
}

func zoneOf(r *http.Request) *time.Location {
	if name := r.URL.Query().Get("tz"); name != "" && len(name) < 64 {
		if loc, err := time.LoadLocation(name); err == nil {
			return loc
		}
	}
	return time.Local
}

func deviceOf(agent string) string {
	browser := ""
	switch {
	case strings.Contains(agent, "Edg/"):
		browser = "Edge"
	case strings.Contains(agent, "OPR/"):
		browser = "Opera"
	case strings.Contains(agent, "YaBrowser/"):
		browser = "Yandex Browser"
	case strings.Contains(agent, "Firefox/"):
		browser = "Firefox"
	case strings.Contains(agent, "Chrome/"):
		browser = "Chrome"
	case strings.Contains(agent, "Safari/"):
		browser = "Safari"
	}
	system := ""
	switch {
	case strings.Contains(agent, "iPhone"):
		system = "iPhone"
	case strings.Contains(agent, "iPad"):
		system = "iPad"
	case strings.Contains(agent, "Android"):
		system = "Android"
	case strings.Contains(agent, "Mac OS X"), strings.Contains(agent, "Macintosh"):
		system = "macOS"
	case strings.Contains(agent, "Windows"):
		system = "Windows"
	case strings.Contains(agent, "Linux"):
		system = "Linux"
	}
	switch {
	case browser != "" && system != "":
		return browser + " on " + system
	case browser != "":
		return browser
	case system != "":
		return system
	}
	return ""
}
