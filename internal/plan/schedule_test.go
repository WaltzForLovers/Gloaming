package plan

import (
	"testing"
	"time"
)

func TestWeeklyScheduleAndForecastAgree(t *testing.T) {
	monday := time.Date(2026, 12, 14, 0, 0, 0, 0, time.UTC)
	schedule := Schedule{Minutes: [7]int{40, 0, 90, 0, 0, 0, 0}}
	runtimes := []int{40, 60, 110, 40}
	slot := Slot{}
	for _, minutes := range runtimes {
		slot.Episodes = append(slot.Episodes, Episode{Minutes: minutes})
	}
	week := ScheduledWeek([]Slot{slot}, schedule, monday, 8)
	want := []int{40, 0, 60, 0, 0, 0, 0, 110}
	for day, minutes := range want {
		if week[day].Minutes != minutes {
			t.Fatalf("day %d: got %d minutes, want %d", day, week[day].Minutes, minutes)
		}
	}
	rhythm := ScheduledRhythm(schedule, monday, []Item{{Remaining: runtimes}})
	if !rhythm.QueueScheduled || rhythm.QueueOffset != 9 {
		t.Fatalf("unexpected forecast: %+v", rhythm)
	}
	schedule.OverrideDate = monday.Format(time.DateOnly)
	schedule.OverrideMinutes = 100
	rhythm = ScheduledRhythm(schedule, monday, []Item{{Remaining: []int{40, 60}}})
	if rhythm.QueueOffset != 0 || !rhythm.QueueScheduled || schedule.Budget(monday.AddDate(0, 0, 7)) != 40 {
		t.Fatalf("unexpected override: %+v", rhythm)
	}
}

func TestAllDaysOffCanStillUseTodayOverride(t *testing.T) {
	today := time.Now()
	schedule := Schedule{OverrideDate: today.Format(time.DateOnly), OverrideMinutes: 45}
	rhythm := ScheduledRhythm(schedule, today, []Item{{Remaining: []int{30}}, {Remaining: []int{40}}})
	if !rhythm.CurrentScheduled || rhythm.QueueScheduled {
		t.Fatalf("unexpected incomplete forecast: %+v", rhythm)
	}
}
