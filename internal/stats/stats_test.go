package stats

import (
	"testing"
	"time"

	"github.com/WaltzForLovers/Gloaming/internal/storage"
)

func TestBuildCountsDaysStreaksAndForecast(t *testing.T) {
	loc := time.FixedZone("UTC+4", 4*3600)
	now := time.Date(2026, 12, 10, 23, 30, 0, 0, loc)
	at := func(day, hour int) time.Time { return time.Date(2026, 12, day, hour, 0, 0, 0, loc) }
	watches := []storage.Watch{
		{At: at(10, 21), Dated: true, Minutes: 40, Genres: []string{"Drama", "Crime"}},
		{At: at(10, 22), Dated: true, Minutes: 20, Genres: []string{"Drama"}},
		{At: at(9, 20), Dated: true, Minutes: 50, Genres: []string{"Drama"}},
		{At: at(8, 1).Add(-2 * time.Hour), Dated: true, Minutes: 30, Genres: []string{"Comedy"}},
		{At: at(5, 20), Dated: true, Minutes: 45},
		{At: at(4, 20), Dated: true, Minutes: 45},
		{At: at(3, 20), Dated: true, Minutes: 45},
		{At: at(2, 20), Dated: true, Minutes: 45},
		{At: at(10, 23), Dated: true, Bulk: true, Minutes: 600, Genres: []string{"Anime"}, TitleID: 8, TitleName: "Frieren"},
		{Minutes: 120, Film: true, Genres: []string{"Drama"}, TitleID: 9, TitleName: "Heat"},
	}
	got := Build(Input{Watches: watches, Seasons: 2, Daily: 40, QueueMinutes: 400, Now: now, Loc: loc})

	if got.Today != 60 || got.CaughtUp != 600 {
		t.Fatalf("today %d caught up %d", got.Today, got.CaughtUp)
	}
	if got.WeekMinutes != 140 || got.WeekTarget != 280 {
		t.Fatalf("week %d of %d", got.WeekMinutes, got.WeekTarget)
	}
	if got.Streak != 2 || got.BestStreak != 4 {
		t.Fatalf("streak %d best %d", got.Streak, got.BestStreak)
	}
	if got.TotalMinutes != 1040 || got.Episodes != 9 || got.Films != 1 || got.Seasons != 2 {
		t.Fatalf("totals %+v", got)
	}
	if len(got.Days) != 30 || got.Days[29].Date != "2026-12-10" || got.Days[29].Minutes != 60 || got.Days[27].Minutes != 0 || got.Days[26].Minutes != 30 {
		t.Fatalf("days %+v", got.Days[26:])
	}
	if len(got.Weeks) != 12 || got.Weeks[11].Date != "2026-12-07" || got.Weeks[11].Minutes != 140 || got.Weeks[10].Minutes != 180 {
		t.Fatalf("weeks %+v", got.Weeks[10:])
	}
	if got.Year[0].Date != "2025-12-08" || got.Year[len(got.Year)-1].Date != "2026-12-10" {
		t.Fatalf("year %s..%s", got.Year[0].Date, got.Year[len(got.Year)-1].Date)
	}
	if got.Genres[0].Name != "Anime" || got.Genres[1].Name != "Drama" || got.Genres[1].Minutes != 230 {
		t.Fatalf("genres %+v", got.Genres)
	}
	if got.Mix != (Mix{Series: 320, Anime: 600, Films: 120}) {
		t.Fatalf("mix %+v", got.Mix)
	}
	if len(got.Top) != 3 || got.Top[0].Name != "Frieren" || got.Top[1].Minutes != 320 || got.Top[1].Episodes != 8 || !got.Top[2].Film {
		t.Fatalf("top %+v", got.Top)
	}
	if got.Pace != 36 || got.Forecast != "2026-12-21" || got.Planned != "2026-12-19" || got.Since != "2026-12-02" {
		t.Fatalf("pace %d forecast %s planned %s since %s", got.Pace, got.Forecast, got.Planned, got.Since)
	}
}

func TestBuildWithNothingWatched(t *testing.T) {
	got := Build(Input{Now: time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC), QueueMinutes: 100})
	if got.Streak != 0 || got.Pace != 0 || got.Forecast != "" || got.Planned != "" || len(got.Days) != 30 || got.Since != "" {
		t.Fatalf("%+v", got)
	}
}

func TestPaceUsesCalendarDaysAcrossDaylightSaving(t *testing.T) {
	loc, err := time.LoadLocation("America/New_York")
	if err != nil {
		t.Fatal(err)
	}
	first := time.Date(2026, 3, 8, 1, 0, 0, 0, loc)
	now := time.Date(2026, 3, 9, 12, 0, 0, 0, loc)
	got := Build(Input{
		Now: now,
		Loc: loc,
		Watches: []storage.Watch{
			{At: first, Dated: true, Minutes: 60},
		},
	})
	if got.Pace != 30 || got.Today != 0 || got.Since != "2026-03-08" {
		t.Fatalf("pace %d, today %d, since %s", got.Pace, got.Today, got.Since)
	}
}
