package plan

import (
	"errors"
	"testing"
)

func eps(minutes ...int) []Episode {
	out := make([]Episode, len(minutes))
	for i, m := range minutes {
		out[i] = Episode{ID: int64(100 + i), Number: i + 1, Minutes: m}
	}
	return out
}

func TestTonightFillsInOrderAndSuggests(t *testing.T) {
	slots := []Slot{
		{QueueID: 1, Title: "Stranger Things", Episodes: eps(51, 60, 55)},
		{QueueID: 2, Title: "Long Show", Episodes: eps(45)},
		{QueueID: 3, Title: "Short Show", Episodes: eps(22, 22)},
		{QueueID: 4, Title: "Unknown", Episodes: eps(0)},
		{QueueID: 5, Title: "Tiny", Episodes: eps(11)},
		{QueueID: 6, Title: "Later", Episodes: eps(5)},
	}
	got, err := Tonight(slots, 90)
	if err != nil {
		t.Fatal(err)
	}
	if len(got.Picks) != 1 || got.Picks[0].Episode.Minutes != 51 || got.Spent != 51 || got.Left != 39 {
		t.Fatalf("picks %+v spent %d left %d", got.Picks, got.Spent, got.Left)
	}
	if got.Overflow == nil || got.Overflow.Episode.Number != 2 || got.Extra != 21 || got.Overflow.Start != 51 {
		t.Fatalf("overflow %+v extra %d", got.Overflow, got.Extra)
	}
	if len(got.Fillers) != 2 || got.Fillers[0].Title != "Short Show" || got.Fillers[1].Title != "Tiny" {
		t.Fatalf("fillers %+v", got.Fillers)
	}
}

func TestTonightEverythingFits(t *testing.T) {
	got, err := Tonight([]Slot{{Title: "A", Episodes: eps(20, 20)}, {Title: "B", Episodes: eps(0, 30)}}, 120)
	if err != nil {
		t.Fatal(err)
	}
	if len(got.Picks) != 3 || got.Overflow != nil || got.Left != 50 || got.Picks[2].Start != 40 || len(got.Fillers) != 0 {
		t.Fatalf("%+v", got)
	}
	if _, err := Tonight(nil, 0); !errors.Is(err, ErrInvalidFreeTime) {
		t.Fatalf("zero window: %v", err)
	}
}

func TestWeekSpreadsEpisodesWithoutSplitting(t *testing.T) {
	slots := []Slot{
		{Title: "A", Episodes: eps(50, 50, 50)},
		{Title: "B", Episodes: eps(100)},
		{Title: "C", Episodes: eps(20, 0, 20)},
	}
	days := Week(slots, 60, 4)
	if len(days) != 4 {
		t.Fatalf("days %d", len(days))
	}
	want := [][]int{{50}, {50}, {50}, {100}}
	for i, day := range days {
		var got []int
		for _, p := range day.Picks {
			got = append(got, p.Episode.Minutes)
		}
		if len(got) != len(want[i]) || got[0] != want[i][0] {
			t.Fatalf("day %d: %v", i, got)
		}
	}
	more := Week(slots, 120, 3)
	if more[0].Minutes != 100 || more[1].Minutes != 50 || more[2].Minutes != 120 || len(more[2].Picks) != 2 || more[2].Picks[1].Start != 100 {
		t.Fatalf("120 a day: %+v", more)
	}
	if empty := Week(slots, 0, 7); len(empty) != 7 || len(empty[0].Picks) != 0 {
		t.Fatalf("no pace: %+v", empty)
	}
}
