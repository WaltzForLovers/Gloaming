package stats

import (
	"slices"
	"sort"
	"time"

	"github.com/WaltzForLovers/Gloaming/internal/plan"
	"github.com/WaltzForLovers/Gloaming/internal/storage"
)

const (
	dayLayout  = "2006-01-02"
	paceWindow = 14
	topGenres  = 5
	topTitles  = 6
)

type Input struct {
	Watches      []storage.Watch
	Seasons      int
	Daily        int
	Schedule     *plan.Schedule
	QueueMinutes int
	Queue        []plan.Item
	Now          time.Time
	Loc          *time.Location
}

type Day struct {
	Date    string `json:"date"`
	Minutes int    `json:"minutes"`
}

type Genre struct {
	Name    string `json:"name"`
	Minutes int    `json:"minutes"`
	Share   int    `json:"share"`
}

type Mix struct {
	Series int `json:"series"`
	Anime  int `json:"anime"`
	Films  int `json:"films"`
}

type Title struct {
	ID       int64  `json:"titleId"`
	Name     string `json:"name"`
	Poster   string `json:"poster"`
	Minutes  int    `json:"minutes"`
	Episodes int    `json:"episodes"`
	Film     bool   `json:"film"`
}

type Summary struct {
	Mix          Mix     `json:"mix"`
	Top          []Title `json:"top"`
	WeekMinutes  int     `json:"weekMinutes"`
	WeekTarget   int     `json:"weekTarget"`
	Today        int     `json:"today"`
	Streak       int     `json:"streak"`
	BestStreak   int     `json:"bestStreak"`
	TotalMinutes int     `json:"totalMinutes"`
	CaughtUp     int     `json:"caughtUp"`
	Episodes     int     `json:"episodes"`
	Films        int     `json:"films"`
	Seasons      int     `json:"seasons"`
	Days         []Day   `json:"days"`
	Weeks        []Day   `json:"weeks"`
	Year         []Day   `json:"year"`
	Genres       []Genre `json:"genres"`
	Pace         int     `json:"pace"`
	PaceDays     int     `json:"paceDays"`
	Daily        int     `json:"daily"`
	ChartDaily   int     `json:"chartDaily"`
	QueueMinutes int     `json:"queueMinutes"`
	Forecast     string  `json:"forecast"`
	Planned      string  `json:"planned"`
	Since        string  `json:"since"`
}

func Build(in Input) Summary {
	loc := in.Loc
	if loc == nil {
		loc = time.UTC
	}
	today := dayOf(in.Now.In(loc))
	daily := map[string]int{}
	genres := map[string]int{}
	var out Summary
	var first time.Time
	titles := map[int64]*Title{}
	var order []int64
	for _, w := range in.Watches {
		minutes := max(w.Minutes, 0)
		out.TotalMinutes += minutes
		if w.Film {
			out.Films++
		} else {
			out.Episodes++
		}
		switch {
		case w.Film:
			out.Mix.Films += minutes
		case slices.Contains(w.Genres, "Anime"):
			out.Mix.Anime += minutes
		default:
			out.Mix.Series += minutes
		}
		t, ok := titles[w.TitleID]
		if !ok {
			t = &Title{ID: w.TitleID, Name: w.TitleName, Poster: w.Poster, Film: w.Film}
			titles[w.TitleID] = t
			order = append(order, w.TitleID)
		}
		t.Minutes += minutes
		t.Episodes++
		for _, genre := range w.Genres {
			if genre != "" {
				genres[genre] += minutes
			}
		}
		if !w.Dated {
			continue
		}
		if w.Bulk {
			out.CaughtUp += minutes
			continue
		}
		day := dayOf(w.At.In(loc))
		daily[day.Format(dayLayout)] += minutes
		if first.IsZero() || day.Before(first) {
			first = day
		}
	}
	out.Seasons = in.Seasons
	out.Daily = max(in.Daily, 0)
	out.QueueMinutes = max(in.QueueMinutes, 0)
	out.Today = daily[today.Format(dayLayout)]

	weekStart := today.AddDate(0, 0, -((int(today.Weekday()) + 6) % 7))
	for d := weekStart; !d.After(today); d = d.AddDate(0, 0, 1) {
		out.WeekMinutes += daily[d.Format(dayLayout)]
	}
	out.WeekTarget = max(in.Daily, 0) * 7
	out.ChartDaily = max(in.Daily, 0)
	if in.Schedule != nil {
		out.WeekTarget = 0
		out.ChartDaily = in.Schedule.Budget(weekStart)
		for offset := 0; offset < 7; offset++ {
			budget := in.Schedule.Budget(weekStart.AddDate(0, 0, offset))
			out.WeekTarget += budget
			if budget != out.ChartDaily {
				out.ChartDaily = 0
			}
		}
	}

	for i := 29; i >= 0; i-- {
		d := today.AddDate(0, 0, -i)
		out.Days = append(out.Days, Day{Date: d.Format(dayLayout), Minutes: daily[d.Format(dayLayout)]})
	}
	for i := 11; i >= 0; i-- {
		start := weekStart.AddDate(0, 0, -7*i)
		sum := 0
		for d := start; d.Before(start.AddDate(0, 0, 7)) && !d.After(today); d = d.AddDate(0, 0, 1) {
			sum += daily[d.Format(dayLayout)]
		}
		out.Weeks = append(out.Weeks, Day{Date: start.Format(dayLayout), Minutes: sum})
	}
	for d := weekStart.AddDate(0, 0, -7*52); !d.After(today); d = d.AddDate(0, 0, 1) {
		out.Year = append(out.Year, Day{Date: d.Format(dayLayout), Minutes: daily[d.Format(dayLayout)]})
	}

	start := today
	if daily[today.Format(dayLayout)] == 0 {
		start = today.AddDate(0, 0, -1)
	}
	for d := start; daily[d.Format(dayLayout)] > 0; d = d.AddDate(0, 0, -1) {
		out.Streak++
	}
	if !first.IsZero() {
		run := 0
		for d := first; !d.After(today); d = d.AddDate(0, 0, 1) {
			if daily[d.Format(dayLayout)] > 0 {
				run++
				out.BestStreak = max(out.BestStreak, run)
			} else {
				run = 0
			}
		}
		out.Since = first.Format(dayLayout)
	}

	out.Genres = rankGenres(genres, out.TotalMinutes)
	out.Top = rankTitles(titles, order)

	recent := 0
	for i := 0; i < paceWindow; i++ {
		recent += daily[today.AddDate(0, 0, -i).Format(dayLayout)]
	}
	window := paceWindow
	if !first.IsZero() {
		if span := int(today.Sub(first).Hours()/24) + 1; span < window {
			window = span
		}
	}
	if recent > 0 {
		out.Pace = (recent + window - 1) / window
		out.PaceDays = window
	}
	if in.QueueMinutes > 0 {
		if out.Pace > 0 {
			out.Forecast = finish(today, in.Queue, in.QueueMinutes, out.Pace)
		}
		if in.Schedule != nil {
			rhythm := plan.ScheduledRhythm(*in.Schedule, today, in.Queue)
			if rhythm.QueueScheduled {
				out.Planned = today.AddDate(0, 0, rhythm.QueueOffset).Format(dayLayout)
			}
		} else if in.Daily > 0 {
			out.Planned = finish(today, in.Queue, in.QueueMinutes, in.Daily)
		}
	}
	return out
}

func finish(today time.Time, items []plan.Item, remaining, perDay int) string {
	offset, _ := plan.FinishOffset(remaining, perDay)
	if items != nil {
		offset = plan.RhythmOf(perDay, items).QueueOffset
	}
	return today.AddDate(0, 0, max(offset, 0)).Format(dayLayout)
}

func rankGenres(minutes map[string]int, total int) []Genre {
	list := make([]Genre, 0, len(minutes))
	for name, m := range minutes {
		if m > 0 {
			list = append(list, Genre{Name: name, Minutes: m})
		}
	}
	sort.Slice(list, func(i, j int) bool {
		if list[i].Minutes != list[j].Minutes {
			return list[i].Minutes > list[j].Minutes
		}
		return list[i].Name < list[j].Name
	})
	if len(list) > topGenres {
		list = list[:topGenres]
	}
	for i := range list {
		if total > 0 {
			list[i].Share = min(100, (list[i].Minutes*100+total/2)/total)
		}
	}
	return list
}

func rankTitles(titles map[int64]*Title, order []int64) []Title {
	list := make([]Title, 0, len(order))
	for _, id := range order {
		list = append(list, *titles[id])
	}
	sort.SliceStable(list, func(i, j int) bool { return list[i].Minutes > list[j].Minutes })
	if len(list) > topTitles {
		list = list[:topTitles]
	}
	return list
}

// dayOf keeps the local calendar date with a fixed-length day for arithmetic.
func dayOf(t time.Time) time.Time {
	return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, time.UTC)
}
