package plan

const fillerLimit = 2

type Episode struct {
	ID      int64
	Number  int
	Name    string
	Minutes int
}

// Slot is one queue entry with its unwatched episodes in watch order.
type Slot struct {
	QueueID  int64
	TitleID  int64
	Title    string
	Season   int
	Poster   string
	Episodes []Episode
}

type Pick struct {
	QueueID int64
	TitleID int64
	Title   string
	Season  int
	Poster  string
	Episode Episode
	Start   int
}

type Evening struct {
	Picks    []Pick
	Spent    int
	Left     int
	Overflow *Pick
	Extra    int
	Fillers  []Pick
}

type Day struct {
	Offset  int
	Minutes int
	Picks   []Pick
}

// Tonight fills one window in queue order. It stops at the first episode that
// does not fit, reports how much longer that episode needs, and suggests the
// next episode of later titles that still fits into what is left.
func Tonight(slots []Slot, free int) (Evening, error) {
	if free <= 0 || free > MaxFreeMinutes {
		return Evening{}, ErrInvalidFreeTime
	}
	out := Evening{Left: free}
	blocked := -1
	for i, slot := range slots {
		for _, ep := range slot.Episodes {
			if ep.Minutes <= 0 {
				continue
			}
			pick := pickOf(slot, ep, out.Spent)
			if ep.Minutes > out.Left {
				out.Overflow = &pick
				out.Extra = ep.Minutes - out.Left
				blocked = i
				break
			}
			out.Picks = append(out.Picks, pick)
			out.Spent += ep.Minutes
			out.Left -= ep.Minutes
		}
		if blocked >= 0 {
			break
		}
	}
	if blocked < 0 || out.Left <= 0 {
		return out, nil
	}
	for _, slot := range slots[blocked+1:] {
		ep, ok := firstKnown(slot)
		if !ok || ep.Minutes > out.Left {
			continue
		}
		out.Fillers = append(out.Fillers, pickOf(slot, ep, out.Spent))
		if len(out.Fillers) == fillerLimit {
			break
		}
	}
	return out, nil
}

// Week lays the queue out day by day at a daily pace. An episode never splits
// across days; one longer than the whole day gets a day to itself.
func Week(slots []Slot, daily, days int) []Day {
	out := make([]Day, days)
	for i := range out {
		out[i].Offset = i
	}
	if daily <= 0 || days <= 0 {
		return out
	}
	day := 0
	for _, slot := range slots {
		for _, ep := range slot.Episodes {
			if ep.Minutes <= 0 {
				continue
			}
			if startsNextDay(out[day].Minutes, ep.Minutes, daily) {
				day++
			}
			if day >= days {
				return out
			}
			out[day].Picks = append(out[day].Picks, pickOf(slot, ep, out[day].Minutes))
			out[day].Minutes += ep.Minutes
		}
	}
	return out
}

func startsNextDay(used, runtime, daily int) bool {
	return used > 0 && used+runtime > daily
}

func pickOf(slot Slot, ep Episode, start int) Pick {
	return Pick{QueueID: slot.QueueID, TitleID: slot.TitleID, Title: slot.Title, Season: slot.Season, Poster: slot.Poster, Episode: ep, Start: start}
}

func firstKnown(slot Slot) (Episode, bool) {
	for _, ep := range slot.Episodes {
		if ep.Minutes > 0 {
			return ep, true
		}
	}
	return Episode{}, false
}
