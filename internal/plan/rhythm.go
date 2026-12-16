package plan

import "errors"

const MaxDailyMinutes = 24 * 60

var ErrInvalidDaily = errors.New("invalid daily minutes")

// Rhythm is a minutes-per-day pace across the queue.
// Offsets count days after today; today is 0.
// An offset is meaningful only when the matching minutes and the pace are both positive.
type Rhythm struct {
	DailyMinutes   int
	CurrentTitle   string
	CurrentMinutes int
	CurrentOffset  int
	HasCurrent     bool
	QueueMinutes   int
	QueueOffset    int
	HasQueue       bool
}

func NormalizeDaily(minutes int) (int, error) {
	if minutes < 0 || minutes > MaxDailyMinutes {
		return 0, ErrInvalidDaily
	}
	return minutes, nil
}

// FinishOffset reports when a pace of daily minutes uses up remaining minutes.
func FinishOffset(remaining, daily int) (int, bool) {
	if remaining <= 0 || daily <= 0 {
		return 0, false
	}
	span := (remaining + daily - 1) / daily
	return span - 1, true
}

// RhythmOf takes the queue in watch order. The current title is the first
// one that still has a known runtime. Finished and unknown titles are skipped.
func RhythmOf(daily int, items []Item) Rhythm {
	out := Rhythm{DailyMinutes: daily}
	day, used := 0, 0
	for _, item := range items {
		runtimes, _ := episodeRuntimes(item)
		minutes := 0
		for _, runtime := range runtimes {
			if runtime <= 0 {
				continue
			}
			if daily > 0 && startsNextDay(used, runtime, daily) {
				day++
				used = 0
			}
			used += runtime
			minutes += runtime
		}
		if minutes == 0 {
			continue
		}
		out.QueueMinutes += minutes
		if !out.HasCurrent {
			out.HasCurrent = true
			out.CurrentTitle = item.Title
			out.CurrentMinutes = minutes
			out.CurrentOffset = day
		}
	}
	out.HasQueue = out.QueueMinutes > 0
	out.QueueOffset = day
	return out
}
