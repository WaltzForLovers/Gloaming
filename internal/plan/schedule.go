package plan

import "time"

// Schedule stores Monday through Sunday. The optional override expires by local date.
type Schedule struct {
	Minutes         [7]int
	OverrideDate    string
	OverrideMinutes int
}

func Uniform(daily int) Schedule {
	return Schedule{Minutes: [7]int{daily, daily, daily, daily, daily, daily, daily}}
}

func (s Schedule) Budget(date time.Time) int {
	if s.OverrideDate != "" && date.Format(time.DateOnly) == s.OverrideDate {
		return s.OverrideMinutes
	}
	return s.Minutes[(int(date.Weekday())+6)%7]
}

func (s Schedule) Total() int {
	total := 0
	for _, minutes := range s.Minutes {
		total += minutes
	}
	return total
}

// scheduler places whole episodes in queue order. Oversize episodes use a day
// of their own only when no available day has a large enough budget.
type scheduler struct {
	schedule  Schedule
	today     time.Time
	maxBudget int
	day, used int
}

func newScheduler(s Schedule, today time.Time) scheduler {
	maxBudget := s.Budget(today)
	for offset := 1; offset <= 7; offset++ {
		maxBudget = max(maxBudget, s.Budget(today.AddDate(0, 0, offset)))
	}
	return scheduler{schedule: s, today: today, maxBudget: maxBudget}
}

func (s *scheduler) place(runtime int) (day, start int, ok bool) {
	// If today's override is the only opening, avoid searching beyond today.
	for s.maxBudget > 0 {
		budget := s.schedule.Budget(s.today.AddDate(0, 0, s.day))
		if budget > 0 && (s.used+runtime <= budget || (s.used == 0 && runtime > s.maxBudget)) {
			start := s.used
			s.used += runtime
			return s.day, start, true
		}
		s.day++
		s.used = 0
		// Once today is over, a large one-off window no longer counts.
		if s.day == 1 {
			s.maxBudget = 0
			for _, minutes := range s.schedule.Minutes {
				s.maxBudget = max(s.maxBudget, minutes)
			}
		}
	}
	return 0, 0, false
}
