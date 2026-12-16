package httpapi

import (
	"net/http"
	"time"

	"github.com/WaltzForLovers/Gloaming/internal/plan"
	"github.com/WaltzForLovers/Gloaming/internal/queue"
)

const weekDays = 7

func (s *server) week(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	items, err := s.queue.List(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	schedule, err := s.queue.Schedule(r.Context(), user.ID)
	if err != nil {
		s.writeErr(w, err)
		return
	}
	today := time.Now().In(zoneOf(r))
	days := plan.ScheduledWeek(slotsOf(items), schedule, today, weekDays)
	out := make([]map[string]any, 0, len(days))
	for _, day := range days {
		out = append(out, map[string]any{"offset": day.Offset, "budget": day.Budget, "date": day.Date, "minutes": day.Minutes, "picks": picksJSON(day.Picks)})
	}
	writeJSON(w, http.StatusOK, map[string]any{"daily": schedule.Budget(today), "days": out})
}

func slotsOf(items []queue.Item) []plan.Slot {
	slots := make([]plan.Slot, 0, len(items))
	for _, item := range items {
		poster := item.SeasonPoster
		if poster == "" {
			poster = item.Poster
		}
		slot := plan.Slot{QueueID: item.ID, TitleID: item.TitleID, Title: item.Name, Season: item.SeasonNumber, Poster: poster}
		for _, ep := range item.Unwatched {
			slot.Episodes = append(slot.Episodes, plan.Episode{ID: ep.ID, Number: ep.Number, Name: ep.Name, Minutes: ep.Runtime})
		}
		slots = append(slots, slot)
	}
	return slots
}

func eveningJSON(e plan.Evening) map[string]any {
	out := map[string]any{
		"picks":   picksJSON(e.Picks),
		"spent":   e.Spent,
		"left":    e.Left,
		"fillers": picksJSON(e.Fillers),
	}
	if e.Overflow != nil {
		out["overflow"] = pickJSON(*e.Overflow)
		out["extra"] = e.Extra
	}
	return out
}

func picksJSON(picks []plan.Pick) []map[string]any {
	out := make([]map[string]any, 0, len(picks))
	for _, p := range picks {
		out = append(out, pickJSON(p))
	}
	return out
}

func pickJSON(p plan.Pick) map[string]any {
	return map[string]any{
		"queueId": p.QueueID, "titleId": p.TitleID, "title": p.Title, "season": p.Season, "poster": p.Poster,
		"episodeId": p.Episode.ID, "number": p.Episode.Number, "name": p.Episode.Name, "minutes": p.Episode.Minutes,
		"start": p.Start,
	}
}
