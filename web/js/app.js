const EASE = "cubic-bezier(0.2, 0, 0, 1)";
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const tryQueries = [
  "Frieren", "Severance", "The Bear", "Dune", "Arcane", "Shogun", "Fallout", "Succession",
  "Dark", "Fargo", "Mindhunter", "True Detective", "Better Call Saul", "The Last of Us",
  "Attack on Titan", "Death Note", "Cowboy Bebop", "Vinland Saga", "Spirited Away", "Interstellar",
  "Oppenheimer", "Parasite", "Blade Runner 2049", "Mad Men", "Twin Peaks", "Ted Lasso",
  "Andor", "Peaky Blinders", "Chainsaw Man", "Mob Psycho 100",
];

function pickTries(count) {
  const pool = tryQueries.slice();
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

const featuredQueries = [
  "Breaking Bad",
  "Chernobyl",
  "Stranger Things",
  "The Bear",
  "Sherlock",
  "Game of Thrones",
  "The Sopranos",
  "The Office",
];

async function api(path, options) {
  const init = options || {};
  const headers = {};
  let body;
  if (init.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(init.body);
  }
  let response;
  try {
    response = await fetch(path, {
      method: init.method || "GET",
      headers,
      body,
      credentials: "same-origin",
    });
  } catch {
    throw new Error("Could not reach the program.");
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error((data.error && data.error.message) || "Something went wrong. Try again.");
    error.status = response.status;
    error.code = data.error && data.error.code;
    throw error;
  }
  return data;
}

function gone(err) {
  if (err.status === 401) {
    location.replace("login.html");
    return true;
  }
  return false;
}

function mapCard(card) {
  return {
    id: card.id,
    titleId: card.titleId || card.id,
    name: card.name,
    year: card.year,
    episodes: card.episodeCount,
    average: card.averageMinutes,
    kind: card.kind || "",
    poster: card.poster || "",
    assembling: Boolean(card.assembling),
    about: card.summary || "",
    genres: card.genres || [],
    rating: card.rating || 0,
  };
}

let openDropdown = null;

function closeOpenDropdown() {
  if (openDropdown) openDropdown.close(false);
}

document.addEventListener("pointerdown", (event) => {
  if (openDropdown && !openDropdown.el.contains(event.target)) openDropdown.close(false);
});

function dropdown(options) {
  const kind = options.kind || "menu";
  const wrap = document.createElement("div");
  wrap.className = "dd" + (options.className ? " " + options.className : "");
  const button = options.trigger || document.createElement("button");
  button.type = "button";
  if (!options.trigger) button.className = "dd-trigger";
  button.setAttribute("aria-haspopup", kind === "select" ? "listbox" : "menu");
  button.setAttribute("aria-expanded", "false");
  const list = document.createElement("div");
  list.className = "dd-list" + (options.align === "end" ? " dd-end" : "");
  list.setAttribute("role", kind === "select" ? "listbox" : "menu");
  list.hidden = true;
  wrap.append(button, list);
  let items = options.items || [];
  let value = options.value;

  const label = () => {
    if (options.trigger) return;
    const current = items.find((item) => item.value === value);
    button.replaceChildren();
    const text = document.createElement("span");
    text.textContent = (options.prefix || "") + (current ? current.label : options.placeholder || "");
    const chevron = document.createElement("span");
    chevron.className = "dd-chevron";
    chevron.setAttribute("aria-hidden", "true");
    button.append(text, chevron);
  };

  const entries = () => [...list.querySelectorAll(".dd-item:not([disabled])")];

  const paint = () => {
    list.replaceChildren();
    items.forEach((item) => {
      if (item.divider) {
        const line = document.createElement("div");
        line.className = "dd-divider";
        list.append(line);
        return;
      }
      const entry = document.createElement(item.href ? "a" : "button");
      entry.className = "dd-item" + (item.danger ? " danger" : "");
      if (item.href) entry.href = item.href;
      else entry.type = "button";
      entry.setAttribute("role", kind === "select" ? "option" : "menuitem");
      entry.tabIndex = -1;
      if (item.disabled) {
        entry.disabled = true;
        entry.setAttribute("aria-disabled", "true");
      }
      if (item.data) Object.entries(item.data).forEach(([key, val]) => { entry.dataset[key] = val; });
      const text = document.createElement("span");
      text.className = "dd-label";
      text.textContent = item.label;
      entry.append(text);
      if (item.hint) {
        const hint = document.createElement("span");
        hint.className = "dd-hint";
        hint.textContent = item.hint;
        entry.append(hint);
      }
      if (kind === "select") {
        const selected = item.value === value;
        entry.setAttribute("aria-selected", String(selected));
        if (selected) entry.classList.add("is-selected");
      }
      entry.addEventListener("click", (event) => {
        if (item.disabled) return;
        if (kind === "select") {
          value = item.value;
          label();
        }
        close(true);
        if (options.onSelect) options.onSelect(item.value, item, event);
      });
      list.append(entry);
    });
  };

  const open = () => {
    if (openDropdown && openDropdown !== self) openDropdown.close(false);
    paint();
    list.hidden = false;
    requestAnimationFrame(() => wrap.classList.add("open"));
    button.setAttribute("aria-expanded", "true");
    openDropdown = self;
    const all = entries();
    const start = all.find((entry) => entry.classList.contains("is-selected")) || all[0];
    if (start) start.focus({ preventScroll: true });
  };

  const close = (focusTrigger) => {
    if (list.hidden) return;
    wrap.classList.remove("open");
    list.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (openDropdown === self) openDropdown = null;
    if (focusTrigger) button.focus({ preventScroll: true });
  };

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    if (list.hidden) open();
    else close(false);
  });
  button.addEventListener("keydown", (event) => {
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && list.hidden) {
      event.preventDefault();
      open();
    }
  });
  list.addEventListener("keydown", (event) => {
    const all = entries();
    const at = all.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = all[(at + step + all.length) % all.length];
      if (next) next.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next = event.key === "Home" ? all[0] : all[all.length - 1];
      if (next) next.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close(false);
    }
  });

  const self = {
    el: wrap,
    button,
    close,
    get value() { return value; },
    setValue(next) {
      value = next;
      label();
    },
    setItems(next) {
      items = next;
      label();
      if (!list.hidden) paint();
    },
  };
  label();
  return self;
}

function mapItem(item) {
  const card = mapCard(item);
  card.id = item.id;
  card.titleId = item.titleId;
  card.seasonId = item.seasonId || 0;
  card.seasonNumber = item.seasonNumber || 0;
  card.seasonPoster = item.seasonPoster || "";
  card.totalEpisodes = item.seasonEpisodes || item.episodeCount;
  card.remainingEpisodes = item.remainingEpisodes;
  card.remainingMinutes = item.remainingMinutes || 0;
  card.next = item.next || null;
  if (item.remainingEpisodes != null) card.episodes = item.remainingEpisodes;
  return card;
}

function posterNode(item, extra) {
  const letter = item.name ? item.name.slice(0, 1) : "";
  const fallback = () => {
    const span = document.createElement("span");
    span.className = "poster fallback" + (extra ? " " + extra : "");
    span.textContent = letter;
    return span;
  };
  if (!item.poster) return fallback();
  const img = document.createElement("img");
  img.className = "poster" + (extra ? " " + extra : "");
  img.alt = "";
  img.src = item.poster;
  img.addEventListener("error", () => img.replaceWith(fallback()));
  return img;
}

function readPickPage() {
  try {
    return Number(sessionStorage.getItem("gloaming.pickPage")) || 0;
  } catch (err) {
    return 0;
  }
}

function rememberPickPage(start) {
  try {
    sessionStorage.setItem("gloaming.pickPage", String(start));
  } catch (err) {
    /* a private window has no storage; the page still turns for this visit */
  }
}

function readPickGenre() {
  try {
    return sessionStorage.getItem("gloaming.pickGenre") || "";
  } catch (err) {
    return "";
  }
}

function rememberPickGenre(genre) {
  try {
    sessionStorage.setItem("gloaming.pickGenre", genre);
  } catch (err) {
    /* a private window has no storage; the filter still works for this visit */
  }
}

const pickGenres = ["Drama", "Comedy", "Action", "Crime", "Anime", "Adventure", "Mystery", "Thriller", "Romance", "Fantasy", "Science-Fiction", "Horror"];
const mainGenres = 5;
const genreCache = new Map();

function loadGenre(genre) {
  if (!genreCache.has(genre)) {
    genreCache.set(genre, api("/api/picks?genre=" + encodeURIComponent(genre))
      .then((data) => data.picks || [])
      .catch((err) => {
        genreCache.delete(genre);
        throw err;
      }));
  }
  return genreCache.get(genre);
}

function paintPicks(list, cards) {
  const every = cards || [];
  const size = 6;
  const more = list.parentElement && list.parentElement.querySelector(".pick-more");
  const genres = pickGenres;
  let genre = readPickGenre();
  if (!genres.includes(genre)) genre = "";
  let all = every;
  let token = 0;
  const choose = (name, keepPage) => {
    genre = name;
    rememberPickGenre(genre);
    if (!keepPage) start = 0;
    paintChips();
    const mine = ++token;
    if (!genre) {
      all = every;
      draw();
      return;
    }
    list.classList.add("is-loading");
    loadGenre(genre).then((found) => {
      if (mine !== token) return;
      list.classList.remove("is-loading");
      all = found;
      if (start >= all.length) start = 0;
      draw();
    }).catch((err) => {
      if (mine !== token) return;
      list.classList.remove("is-loading");
      if (!gone(err)) showError(err.message);
    });
  };
  let start = readPickPage();
  if (start < 0 || start >= all.length || start % size !== 0) start = 0;
  let chips = list.parentElement && list.parentElement.querySelector(".pick-genres");
  if (!chips && list.parentElement && genres.length > 1) {
    chips = document.createElement("div");
    chips.className = "pick-genres";
    list.before(chips);
  }
  const paintChips = () => {
    if (!chips) return;
    chips.hidden = genres.length < 2;
    chips.replaceChildren();
    const lead = genres.slice(0, mainGenres);
    const rest = genres.slice(mainGenres);
    ["", ...lead].forEach((name) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "filter";
      chip.textContent = name || "All";
      chip.setAttribute("aria-pressed", String(name === genre));
      chip.onclick = () => choose(name, false);
      chips.append(chip);
    });
    if (rest.length) {
      const picked = rest.includes(genre);
      const more = dropdown({
        kind: "select",
        className: "genre-more",
        items: rest.map((name) => ({ value: name, label: name })),
        value: picked ? genre : undefined,
        placeholder: "More genres",
        onSelect: (name) => choose(name, false),
      });
      more.button.classList.toggle("is-active", picked);
      chips.append(more.el);
    }
  };
  const draw = () => {
    rememberPickPage(start);
    const shown = all.slice(start, start + size);
    list.dataset.pickSig = genre + "|" + start + ":" + shown.map((card) => card.titleId || card.id).join(",");
    list.replaceChildren();
    shown.forEach((card) => {
      const link = document.createElement("a");
      link.className = "pick";
      link.href = "title.html?id=" + (card.titleId || card.id);
      link.append(posterNode(card, "poster-shelf"));
      const name = document.createElement("span");
      name.className = "pick-name";
      name.textContent = card.name + (card.year ? " · " + card.year : "");
      link.append(name);
      if (card.reason) {
        const why = document.createElement("span");
        why.className = "pick-why";
        why.textContent = card.reason.split("\":")[0] + (card.reason.includes("\":") ? "\"" : "");
        link.title = card.reason;
        link.append(why);
      }
      list.append(link);
    });
    if (more) more.hidden = all.length <= size;
  };
  if (more) {
    more.onclick = () => {
      start += size;
      if (start >= all.length) start = 0;
      draw();
    };
  }
  if (genre) {
    if ((list.dataset.pickSig || "").startsWith(genre + "|") && list.children.length) return;
    choose(genre, true);
    return;
  }
  const shown = all.slice(start, start + size);
  const signature = "|" + start + ":" + shown.map((card) => card.titleId || card.id).join(",");
  if (list.dataset.pickSig === signature && list.children.length) return;
  paintChips();
  draw();
}

function known(item) {
  return item.episodes > 0 && item.average > 0;
}

function kindOf(item) {
  return item.kind === "film" ? "film" : "series";
}

function plural(n, one, other) {
  return n === 1 ? one : other;
}

function formatMinutes(total) {
  if (total < 60) return total + " min";
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes ? hours + " hr " + minutes + " min" : hours + " hr";
}

function finishDay(offset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  let small = date.toLocaleDateString("en-US", { weekday: "long" });
  if (offset === 0) return { big: "Today", small };
  if (offset === 1) return { big: "Tomorrow", small };
  if (date.getFullYear() !== new Date().getFullYear()) small += ", " + date.getFullYear();
  return { big: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }), small };
}

function rhythmParts(rows, rhythm) {
  const unknown = rows.some(runtimeUnknown);
  if (!rhythm.hasCurrent) {
    if (!unknown) return { text: "Everything in the queue is already watched." };
    return { text: "Nothing in the queue has a runtime to count yet." };
  }
  if (!rhythm.hasDates) return { text: "Set a viewing schedule to see your finish dates." };
  const tiles = [];
  if (rhythm.currentScheduled) tiles.push(Object.assign({ label: "Season ends", name: rhythm.currentTitle }, finishDay(rhythm.currentOffset)));
  if (rhythm.queueScheduled) tiles.push(Object.assign({ label: "Queue ends", name: "Based on your schedule" }, finishDay(rhythm.queueOffset)));
  return { tiles, text: !rhythm.queueScheduled ? "Set a recurring schedule to forecast the rest of the queue." :
    unknown ? "Titles without a runtime are left out." : "" };
}

function runtimeUnknown(item) {
  return item.remainingMinutes <= 0 && (item.episodes > 0 || item.totalEpisodes === 0);
}

function readCount(value) {
  const text = value.trim();
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  if (!Number.isInteger(number)) return null;
  return number;
}

function seriesWord(n) {
  return plural(n, "episode", "episodes");
}

function runtimeLine(item) {
  if (item.kind === "film") {
    if (!item.average) return "runtime unknown";
    return formatMinutes(item.average);
  }
  const count = item.episodes ? item.episodes + " " + seriesWord(item.episodes) : "Episode count unknown";
  return count + " · " + (item.average ? item.average + " min on average" : "runtime unknown");
}

function mountDetail(root, item, queued) {
  root.innerHTML = `
    <div class="detail">
      <div class="detail-poster"></div>
      <div class="detail-copy">
        <p class="facts"></p>
        <p class="blurb"></p>
        ${item.kind === "series"
          ? '<div class="detail-actions"><a class="primary" href="title.html?id=' + item.id + '">Seasons</a>'
            + (item.assembling ? "" : '<button class="ghost" type="button" data-whole="' + item.id + '">Whole series</button>')
            + "</div>"
          : (queued ? '<span class="queued">In the queue</span>' : '<button class="primary" type="button" data-add="">Add to queue</button>')}
      </div>
    </div>`;
  root.querySelector(".detail-poster").append(posterNode(item, "poster-lg"));
  root.querySelector(".facts").textContent = [item.year || "", runtimeLine(item)].filter(Boolean).join(" · ");
  const blurb = root.querySelector(".blurb");
  if (item.about) blurb.textContent = item.about;
  else blurb.remove();
  const button = root.querySelector("[data-add]");
  if (button) button.dataset.add = item.titleId;
}

function readStart() {
  try {
    return sessionStorage.getItem("gloaming.start") || "";
  } catch (err) {
    return "";
  }
}

function startOptions(now) {
  const out = [{ value: "", label: "Any time" }, { value: "now", label: "Now" }];
  const first = firstStartSlot(now);
  for (let step = 0; step < 48; step += 1) {
    const minutes = (first + step * 30) % 1440;
    out.push({ value: String(minutes), label: clockOf(minutes), hint: first + step * 30 >= 1440 ? "tomorrow" : "" });
  }
  return out;
}

function firstStartSlot(now) {
  return (Math.floor((now.getHours() * 60 + now.getMinutes()) / 30) + 1) * 30;
}

function startMinutes(value, optionsDate) {
  if (value === "now") {
    const now = new Date();
    return Math.ceil((now.getHours() * 60 + now.getMinutes()) / 5) * 5;
  }
  if (value === "" || value == null) return null;
  const minutes = Number(value);
  if (!Number.isInteger(minutes) || minutes < 0 || minutes >= 1440) return null;
  return minutes < firstStartSlot(optionsDate) ? minutes + 1440 : minutes;
}

function clockOf(minutes) {
  const day = ((minutes % 1440) + 1440) % 1440;
  return clock.format(new Date(2000, 0, 1, Math.floor(day / 60), day % 60));
}

function scheduledClock(minutes) {
  const offset = Math.floor(minutes / 1440);
  return clockOf(minutes) + (offset === 1 ? " (tomorrow)" : offset > 1 ? " (+" + offset + " days)" : "");
}

function offsetLabel(minutes) {
  return "+" + Math.floor(minutes / 60) + ":" + String(minutes % 60).padStart(2, "0");
}

function readFree(form) {
  const hours = Number(form.hours.value);
  const minutes = Number(form.minutes.value);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours < 0 || minutes < 0) return 0;
  const total = hours * 60 + minutes;
  if (total <= 0 || total > 7 * 24 * 60) return 0;
  return total;
}

function readTime(form) {
  const hours = Number(form.hours.value);
  const minutes = Number(form.minutes.value);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
  return { hours, minutes };
}

function showError(text) {
  const alert = document.querySelector(".alert");
  if (!alert) return;
  alert.querySelector("p").textContent = text;
  alert.classList.add("show");
}

function clearError() {
  const alert = document.querySelector(".alert");
  if (!alert) return;
  alert.classList.remove("show");
  alert.querySelector("p").textContent = "";
}

function setBusy(button, on) {
  document.querySelector(".bar").classList.toggle("on", on);
  if (!button) return;
  button.classList.toggle("is-loading", on);
  button.disabled = on;
}

function validName(value) {
  const chars = Array.from(value);
  if (chars.length < 3 || chars.length > 32) return false;
  return chars.every((ch) => ch === "_" || /\p{L}|\p{N}/u.test(ch));
}

function weakPassword(value) {
  return !/\p{L}/u.test(value) || !/\p{Nd}/u.test(value);
}

function paintChrome(user) {
  const page = document.body.dataset.page;
  document.querySelectorAll(".nav a").forEach((link) => {
    if (link.dataset.page === page) link.setAttribute("aria-current", "page");
  });
  const who = document.querySelector(".who");
  const logout = document.querySelector("#logout");
  if (!who || !user) return;
  const signOut = async () => {
    try {
      await api("/api/logout", { method: "POST" });
    } catch {
      /* cookie is cleared on the next login either way */
    }
    location.href = "login.html";
  };
  const trigger = document.createElement("button");
  trigger.className = "account-trigger" + (page === "profile" || page === "settings" ? " is-current" : "");
  trigger.setAttribute("aria-label", "Account");
  const badge = document.createElement("span");
  badge.className = "avatar avatar-sm";
  badge.setAttribute("aria-hidden", "true");
  const name = document.createElement("span");
  name.className = "account-name";
  const chevron = document.createElement("span");
  chevron.className = "dd-chevron";
  chevron.setAttribute("aria-hidden", "true");
  trigger.append(badge, name, chevron);
  const menu = dropdown({
    kind: "menu",
    align: "end",
    className: "account-menu",
    trigger,
    items: [
      { label: "Profile", href: "profile.html" },
      { label: "Settings", href: "settings.html" },
      { divider: true },
      { label: "Sign out", value: "out" },
    ],
    onSelect: (value) => {
      if (value === "out") signOut();
    },
  });
  paintAccount(user, menu.el);
  who.replaceWith(menu.el);
  logout.remove();
}

function paintAccount(user, root) {
  const box = root || document.querySelector(".account-menu");
  if (!box) return;
  const shown = user.name || user.username || "";
  box.querySelector(".account-name").textContent = shown;
  box.querySelector(".avatar").textContent = initialOf(shown);
}

function initialOf(name) {
  const first = Array.from((name || "").trim())[0];
  return first ? first.toUpperCase() : "";
}

function bindAuth(mode) {
  const form = document.querySelector("form");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    const username = form.username.value.trim();
    const password = form.password.value;
    if (!username) {
      showError("Enter your login.");
      return;
    }
    if (!validName(username)) {
      showError("Login: 3 to 32 characters, letters, digits, and underscore only.");
      return;
    }
    if (Array.from(password).length < 8) {
      showError("Password: at least 8 characters.");
      return;
    }
    if (mode === "register" && weakPassword(password)) {
      showError("Password: at least one letter and one digit.");
      return;
    }
    if (mode === "register" && form.repeat && form.repeat.value !== password) {
      showError("The passwords do not match.");
      return;
    }
    const button = form.querySelector("button");
    setBusy(button, true);
    try {
      if (mode === "register") {
        await api("/api/register", { method: "POST", body: { username, password } });
      }
      await api("/api/login", { method: "POST", body: { username, password } });
      location.href = "queue.html";
    } catch (err) {
      setBusy(button, false);
      showError(err.message);
    }
  });
}

const dayShort = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const dayLong = new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" });
const dayYear = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });
const weekdayShort = new Intl.DateTimeFormat("en", { weekday: "short" });
const weekdayLong = new Intl.DateTimeFormat("en", { weekday: "long" });
const clock = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" });

function parseDay(value) {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function hoursLabel(minutes) {
  if (minutes < 60) return minutes + " min";
  const hours = minutes / 60;
  return (hours >= 10 ? Math.round(hours) : Math.round(hours * 10) / 10) + " hr";
}

function agoLabel(iso) {
  const at = new Date(iso);
  const now = new Date();
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(now) - midnight(at)) / 86400000);
  if (days <= 0) return "Today, " + clock.format(at);
  if (days === 1) return "Yesterday, " + clock.format(at);
  if (days < 7) return weekdayLong.format(at);
  return at.getFullYear() === now.getFullYear() ? dayShort.format(at) : dayYear.format(at);
}

function episodeRange(numbers) {
  const runs = [];
  numbers.forEach((n) => {
    const last = runs[runs.length - 1];
    if (last && n === last[1] + 1) last[1] = n;
    else runs.push([n, n]);
  });
  return runs.map(([a, b]) => (a === b ? "E" + a : "E" + a + "–" + b)).join(", ");
}

function emptyNote(text) {
  const note = document.createElement("p");
  note.className = "panel-empty";
  note.textContent = text;
  return note;
}

function readPeriod() {
  try {
    return sessionStorage.getItem("gloaming.statsPeriod") || "";
  } catch (err) {
    return "";
  }
}

function bindProfile(user) {
  const zone = (Intl.DateTimeFormat().resolvedOptions().timeZone) || "";
  let summary = null;
  let period = ["week", "month", "weeks"].includes(readPeriod()) ? readPeriod() : "week";
  let showAllDone = false;
  let completedList = [];
  let undoingWatch = false;

  const picker = dropdown({
    kind: "select",
    align: "end",
    className: "period-picker",
    value: period,
    items: [
      { value: "week", label: "Last 7 days" },
      { value: "month", label: "Last 30 days" },
      { value: "weeks", label: "Last 12 weeks" },
    ],
    onSelect: (value) => {
      period = value;
      try {
        sessionStorage.setItem("gloaming.statsPeriod", value);
      } catch (err) {
        /* the choice just won't survive a reload */
      }
      paintChart();
    },
  });
  document.querySelector(".chart-period").append(picker.el);

  function paintIdentity(profile) {
    const shown = profile.name || profile.login;
    document.querySelector(".profile-name").textContent = shown;
    document.querySelector(".avatar-lg").textContent = initialOf(shown);
    const since = profile.createdAt ? dayLong.format(new Date(profile.createdAt)) : "";
    document.querySelector(".profile-sub").textContent = "@" + profile.login + (since ? " · with Gloaming since " + since : "");
    paintAccount({ name: shown, username: profile.login });
  }

  function tile(cls, big, small, meter) {
    const box = document.querySelector(".stat-tiles ." + cls);
    box.querySelector(".tile-big").textContent = big;
    box.querySelector(".tile-small").textContent = small;
    const bar = box.querySelector(".tile-meter");
    if (bar) {
      bar.hidden = meter == null;
      bar.firstElementChild.style.width = (meter || 0) + "%";
      box.classList.toggle("is-met", meter >= 100);
    }
  }

  function paintTiles() {
    const s = summary;
    const target = s.weekTarget;
    tile("tile-week", s.weekMinutes ? formatMinutes(s.weekMinutes) : "0 min",
      target ? "of " + formatMinutes(target) + " planned" : (s.today ? formatMinutes(s.today) + " today" : "Nothing yet this week"),
      target ? Math.min(100, Math.round((s.weekMinutes / target) * 100)) : null);
    tile("tile-streak", s.streak + " " + plural(s.streak, "day", "days"),
      s.bestStreak > s.streak ? "Best: " + s.bestStreak + " " + plural(s.bestStreak, "day", "days") : (s.streak ? "Your best so far" : "Watch something to start one"));
    tile("tile-total", hoursLabel(s.totalMinutes),
      s.episodes + " " + plural(s.episodes, "episode", "episodes") + (s.caughtUp ? " · " + hoursLabel(s.caughtUp) + " caught up" : ""));
    tile("tile-done", s.seasons + " " + plural(s.seasons, "season", "seasons"),
      s.films + " " + plural(s.films, "film", "films"));
  }

  function paintChart() {
    if (!summary) return;
    const chart = document.querySelector(".chart");
    const note = document.querySelector(".chart-note");
    const weekly = period === "weeks";
    const points = period === "week" ? summary.days.slice(-7) : weekly ? summary.weeks : summary.days;
    const goal = weekly ? summary.weekTarget : summary.chartDaily;
    const top = Math.max(goal, ...points.map((p) => p.minutes), 1);
    chart.replaceChildren();
    chart.classList.toggle("is-dense", period === "month");
    points.forEach((point, index) => {
      const col = document.createElement("div");
      col.className = "chart-col";
      const day = parseDay(point.date);
      const last = index === points.length - 1;
      const name = weekly ? "Week of " + dayShort.format(day) : weekdayShort.format(day) + ", " + dayShort.format(day);
      col.title = name + " · " + (point.minutes ? formatMinutes(point.minutes) : "nothing");
      const bar = document.createElement("div");
      bar.className = "chart-bar" + (last ? " is-now" : "") + (point.minutes === 0 ? " is-zero" : "");
      bar.style.setProperty("--h", Math.max(point.minutes ? 3 : 0, Math.round((point.minutes / top) * 100)) + "%");
      const value = document.createElement("span");
      value.className = "chart-value";
      value.textContent = point.minutes ? hoursLabel(point.minutes) : "";
      bar.append(value);
      const label = document.createElement("span");
      label.className = "chart-label";
      if (period === "week") label.textContent = weekdayShort.format(day);
      else if (weekly) label.textContent = index % 2 === points.length % 2 ? dayShort.format(day) : "";
      else label.textContent = (points.length - 1 - index) % 7 === 0 ? dayShort.format(day) : "";
      col.append(bar, label);
      chart.append(col);
    });
    if (goal > 0) {
      const line = document.createElement("div");
      line.className = "chart-goal";
      line.style.setProperty("--g", Math.round((goal / top) * 100) + "%");
      const tag = document.createElement("span");
      tag.textContent = "plan " + hoursLabel(goal);
      line.append(tag);
      chart.append(line);
    }
    const total = points.reduce((sum, p) => sum + p.minutes, 0);
    chart.setAttribute("aria-label", "Watching time, " + picker.value + ": " + formatMinutes(total || 0));
    if (!total) {
      note.textContent = "Nothing marked in this period yet. Episodes you mark as watched show up here; whole seasons marked at once count as caught up.";
      return;
    }
    const best = points.reduce((a, b) => (b.minutes > a.minutes ? b : a));
    const average = Math.round(total / points.length);
    note.textContent = weekly
      ? formatMinutes(total) + " in 12 weeks · about " + formatMinutes(average) + " a week · best: week of " + dayShort.format(parseDay(best.date))
      : formatMinutes(total) + " · about " + formatMinutes(average) + " a day · best: " + weekdayShort.format(parseDay(best.date)) + ", " + dayShort.format(parseDay(best.date)) + " (" + formatMinutes(best.minutes) + ")";
  }

  function paintHeat() {
    const box = document.querySelector(".heatmap");
    box.replaceChildren();
    const days = summary.year;
    const top = Math.max(...days.map((d) => d.minutes), 1);
    const weeks = Math.ceil(days.length / 7);
    box.style.setProperty("--weeks", weeks);
    let lastMonth = -1;
    for (let w = 0; w < weeks; w++) {
      const first = days[w * 7];
      if (!first) break;
      const month = parseDay(first.date).getMonth();
      if (month !== lastMonth) {
        if (w < weeks - 2) {
          const tag = document.createElement("span");
          tag.className = "heat-month";
          tag.style.gridColumn = String(w + 1);
          tag.textContent = parseDay(first.date).toLocaleString("en", { month: "short" });
          box.append(tag);
        }
        lastMonth = month;
      }
    }
    let active = 0;
    days.forEach((day, index) => {
      const cell = document.createElement("span");
      const ratio = day.minutes / top;
      const level = day.minutes === 0 ? 0 : ratio <= 0.25 ? 1 : ratio <= 0.5 ? 2 : ratio <= 0.75 ? 3 : 4;
      if (day.minutes) active++;
      cell.className = "heat-cell l" + level;
      cell.style.gridColumn = String(Math.floor(index / 7) + 1);
      cell.style.gridRow = String((index % 7) + 2);
      cell.title = dayShort.format(parseDay(day.date)) + " · " + (day.minutes ? formatMinutes(day.minutes) : "nothing");
      box.append(cell);
    });
    box.setAttribute("aria-label", active + " " + plural(active, "day", "days") + " with something watched in the last year");
    box.parentElement.scrollLeft = box.parentElement.scrollWidth;
  }

  function paintGenres() {
    const box = document.querySelector(".genre-bars");
    box.replaceChildren();
    if (!summary.genres.length) {
      box.append(emptyNote("Your genres show up once you have watched something."));
      return;
    }
    const top = summary.genres[0].minutes || 1;
    summary.genres.forEach((genre) => {
      const row = document.createElement("div");
      row.className = "genre-row";
      const name = document.createElement("span");
      name.className = "genre-name";
      name.textContent = genre.name;
      const track = document.createElement("span");
      track.className = "genre-track";
      const fill = document.createElement("span");
      fill.style.width = Math.max(4, Math.round((genre.minutes / top) * 100)) + "%";
      track.append(fill);
      const value = document.createElement("span");
      value.className = "genre-value";
      value.textContent = hoursLabel(genre.minutes);
      row.append(name, track, value);
      box.append(row);
    });
  }

  function paintForecast() {
    const box = document.querySelector(".forecast");
    box.replaceChildren();
    const s = summary;
    if (!s.queueMinutes) {
      box.append(emptyNote("Queue something with a known runtime to see a forecast."));
      return;
    }
    const line = (label, value, hint) => {
      const row = document.createElement("div");
      row.className = "forecast-row";
      const key = document.createElement("span");
      key.className = "forecast-key";
      key.textContent = label;
      const big = document.createElement("span");
      big.className = "forecast-date";
      big.textContent = value;
      const small = document.createElement("span");
      small.className = "forecast-hint";
      small.textContent = hint;
      row.append(key, big, small);
      box.append(row);
    };
    const left = document.createElement("p");
    left.className = "forecast-left";
    left.textContent = formatMinutes(s.queueMinutes) + " left in the queue";
    box.append(left);
    if (s.forecast) line("At your real pace", dayShort.format(parseDay(s.forecast)),
      "about " + s.pace + " min a day over " + s.paceDays + " " + plural(s.paceDays, "day", "days"));
    else line("At your real pace", "—", "mark a few episodes and this fills in");
    if (s.planned) line("With your plan", dayShort.format(parseDay(s.planned)), "based on your viewing schedule");
    else {
      const tip = document.createElement("p");
      tip.className = "forecast-tip";
      tip.innerHTML = 'Set a <a href="queue.html">weekly schedule</a> on the queue to compare with a plan.';
      box.append(tip);
    }
    if (s.forecast && s.planned) {
      const gap = Math.round((parseDay(s.forecast) - parseDay(s.planned)) / 86400000);
      const verdict = document.createElement("p");
      verdict.className = "forecast-verdict" + (gap > 0 ? " is-late" : " is-early");
      verdict.textContent = gap === 0 ? "Right on plan." : Math.abs(gap) + " " + plural(Math.abs(gap), "day", "days") + (gap > 0 ? " behind the plan." : " ahead of the plan.");
      box.append(verdict);
    }
  }

  function paintRecent(recent) {
    const list = document.querySelector(".recent");
    list.replaceChildren();
    if (!recent.length) {
      list.append(emptyNote("Nothing yet. Mark an episode as watched and it lands here."));
      return;
    }
    recent.forEach((entry) => {
      const row = document.createElement("li");
      row.className = "recent-row";
      const thumb = document.createElement("a");
      thumb.className = "recent-thumb";
      thumb.href = "title.html?id=" + entry.titleId + (entry.season ? "&season=" + entry.season : "");
      thumb.tabIndex = -1;
      thumb.append(posterNode({ name: entry.name, poster: entry.poster }));
      const copy = document.createElement("div");
      copy.className = "recent-copy";
      const name = document.createElement("a");
      name.className = "recent-name";
      name.href = thumb.href;
      name.textContent = entry.name;
      const meta = document.createElement("span");
      meta.className = "recent-meta";
      const parts = [];
      const count = entry.ids.length + " " + plural(entry.ids.length, "episode", "episodes");
      if (entry.film) parts.push("Film");
      else if (entry.batch) parts.push((entry.season ? "Season " + entry.season + " · " : "") + count + " caught up");
      else if (entry.episodes) parts.push((entry.season ? "S" + entry.season + " · " : "") + episodeRange(entry.episodes) + " · " + count);
      else parts.push((entry.season ? "S" + entry.season + " · " : "") + "E" + entry.episode + (entry.episodeName ? " · " + entry.episodeName : ""));
      parts.push(formatMinutes(entry.minutes));
      meta.textContent = parts.join(" · ");
      copy.append(name, meta);
      const side = document.createElement("div");
      side.className = "recent-side";
      const when = document.createElement("span");
      when.className = "recent-when";
      when.textContent = agoLabel(entry.at);
      const undo = document.createElement("button");
      undo.type = "button";
      undo.className = "text-btn recent-undo";
      undo.textContent = "Undo";
      undo.addEventListener("click", async () => {
        if (undoingWatch) return;
        undoingWatch = true;
        clearError();
        setBusy(undo, true);
        try {
          await api("/api/episodes/watched", { method: "POST", body: { ids: entry.ids, watched: false } });
          row.classList.add("is-leaving");
          await Promise.all([loadStats(), loadHistory()]);
        } catch (err) {
          if (!gone(err)) showError(err.message);
        } finally {
          undoingWatch = false;
          setBusy(undo, false);
        }
      });
      side.append(when, undo);
      row.append(thumb, copy, side);
      list.append(row);
    });
  }

  function paintCompleted() {
    const box = document.querySelector(".completed");
    const count = document.querySelector(".completed-count");
    box.replaceChildren();
    const films = completedList.filter((item) => item.film).length;
    const seasons = completedList.length - films;
    document.querySelector(".shelf-count").textContent = completedList.length ? String(completedList.length) : "";
    count.textContent = completedList.length ? [seasons ? seasons + " " + plural(seasons, "season", "seasons") : "", films ? films + " " + plural(films, "film", "films") : ""].filter(Boolean).join(" · ") : "";
    if (!completedList.length) {
      box.append(emptyNote("Finish a season or a film and it goes on this shelf."));
      return;
    }
    const grid = document.createElement("div");
    grid.className = "done-grid";
    const limit = 18;
    (showAllDone ? completedList : completedList.slice(0, limit)).forEach((item) => {
      const card = document.createElement("a");
      card.className = "done-card";
      card.href = "title.html?id=" + item.titleId + (item.season ? "&season=" + item.season : "");
      card.append(posterNode({ name: item.name, poster: item.poster }, "poster-shelf"));
      const name = document.createElement("span");
      name.className = "done-name";
      name.textContent = item.name;
      const meta = document.createElement("span");
      meta.className = "done-meta";
      meta.textContent = [item.film ? "Film" : item.season ? "Season " + item.season : item.episodes + " " + plural(item.episodes, "episode", "episodes"), item.at ? dayShort.format(new Date(item.at)) : ""].filter(Boolean).join(" · ");
      card.append(name, meta);
      grid.append(card);
    });
    box.append(grid);
    if (completedList.length > limit) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "text-btn done-toggle";
      toggle.textContent = showAllDone ? "Show less" : "Show all " + completedList.length;
      toggle.addEventListener("click", () => {
        showAllDone = !showAllDone;
        paintCompleted();
      });
      box.append(toggle);
    }
  }

  function paintMix() {
    const box = document.querySelector(".mix");
    box.replaceChildren();
    const parts = [
      { key: "series", label: "Series", minutes: summary.mix.series },
      { key: "anime", label: "Anime", minutes: summary.mix.anime },
      { key: "films", label: "Films", minutes: summary.mix.films },
    ];
    const total = parts.reduce((sum, part) => sum + part.minutes, 0);
    if (!total) {
      box.append(emptyNote("Once you watch something, this shows how it splits between series, anime, and films."));
      return;
    }
    const bar = document.createElement("div");
    bar.className = "mix-bar";
    const legend = document.createElement("div");
    legend.className = "mix-legend";
    parts.forEach((part) => {
      const share = Math.round((part.minutes / total) * 100);
      if (part.minutes) {
        const seg = document.createElement("span");
        seg.className = "mix-seg mix-" + part.key;
        seg.style.flexGrow = String(part.minutes);
        seg.title = part.label + " · " + share + "%";
        bar.append(seg);
      }
      const item = document.createElement("div");
      item.className = "mix-item" + (part.minutes ? "" : " is-empty");
      const dot = document.createElement("span");
      dot.className = "mix-dot mix-" + part.key;
      const name = document.createElement("span");
      name.className = "mix-name";
      name.textContent = part.label;
      const value = document.createElement("span");
      value.className = "mix-value";
      value.textContent = part.minutes ? share + "% · " + hoursLabel(part.minutes) : "—";
      item.append(dot, name, value);
      legend.append(item);
    });
    box.append(bar, legend);
  }

  function paintTop() {
    const list = document.querySelector(".top-titles");
    list.replaceChildren();
    if (!summary.top.length) {
      list.append(emptyNote("Your most watched titles show up here."));
      return;
    }
    summary.top.forEach((item, index) => {
      const row = document.createElement("li");
      row.className = "top-row";
      const rank = document.createElement("span");
      rank.className = "top-rank";
      rank.textContent = String(index + 1);
      const link = document.createElement("a");
      link.className = "top-link";
      link.href = "title.html?id=" + item.titleId;
      link.append(posterNode({ name: item.name, poster: item.poster }));
      const copy = document.createElement("span");
      copy.className = "top-copy";
      const name = document.createElement("span");
      name.className = "top-name";
      name.textContent = item.name;
      const meta = document.createElement("span");
      meta.className = "top-meta";
      meta.textContent = (item.film ? "Film" : item.episodes + " " + plural(item.episodes, "episode", "episodes")) + " · " + hoursLabel(item.minutes);
      copy.append(name, meta);
      link.append(copy);
      row.append(rank, link);
      list.append(row);
    });
  }

  function paintHeatNote() {
    const days = summary.year.filter((d) => d.minutes > 0).length;
    const total = summary.year.reduce((sum, d) => sum + d.minutes, 0);
    document.querySelector(".heat-note").textContent = days
      ? days + " " + plural(days, "day", "days") + " with something on · " + formatMinutes(total) + " in a year · longest streak " + summary.bestStreak + " " + plural(summary.bestStreak, "day", "days")
      : "Each square is a day. Mark episodes as watched and the days light up.";
  }

  async function loadProfile() {
    paintIdentity(await api("/api/profile"));
  }

  async function loadStats() {
    summary = await api("/api/stats?tz=" + encodeURIComponent(zone));
    paintTiles();
    paintChart();
    paintHeat();
    paintHeatNote();
    paintGenres();
    paintForecast();
    paintMix();
    paintTop();
  }

  bindTabs(".tab", (name) => {
    if (name === "activity") {
      const scroller = document.querySelector(".heat-scroll");
      requestAnimationFrame(() => { scroller.scrollLeft = scroller.scrollWidth; });
    }
  });

  async function loadHistory() {
    const data = await api("/api/history");
    completedList = data.completed || [];
    paintRecent(data.recent || []);
    paintCompleted();
  }

  const fail = (err) => {
    if (!gone(err)) showError(err.message);
  };
  loadProfile().catch(fail);
  loadStats().catch(fail);
  loadHistory().catch((err) => {
    fail(err);
    if (!gone(err)) {
      const message = document.createElement("li");
      message.className = "panel-empty";
      message.textContent = "Could not load watch history. Reload to try again.";
      document.querySelector(".recent").replaceChildren(message);
      document.querySelector(".completed").replaceChildren(emptyNote(message.textContent));
    }
  });
}

function bindSettings(user) {
  const nameForm = document.querySelector(".name-form");
  const passwordForm = document.querySelector(".password-form");
  const passwordNote = document.querySelector(".password-note");
  const deleteForm = document.querySelector(".delete-form");
  const deleteOpen = document.querySelector(".delete-open");
  const othersButton = document.querySelector(".sign-out-others");

  async function loadProfile() {
    const profile = await api("/api/profile");
    document.querySelector(".login-name").textContent = profile.login;
    nameForm.name.placeholder = profile.login;
    if (document.activeElement !== nameForm.name) nameForm.name.value = profile.name || "";
    paintAccount({ name: profile.name || profile.login, username: profile.login });
  }

  function paintSessions(list) {
    const box = document.querySelector(".sessions");
    box.replaceChildren();
    othersButton.hidden = list.filter((s) => !s.current).length === 0;
    list.forEach((session) => {
      const row = document.createElement("li");
      row.className = "session-row" + (session.current ? " is-current" : "");
      const dot = document.createElement("span");
      dot.className = "session-dot";
      dot.setAttribute("aria-hidden", "true");
      const copy = document.createElement("div");
      copy.className = "session-copy";
      const device = document.createElement("span");
      device.className = "session-device";
      device.textContent = session.device;
      const when = document.createElement("span");
      when.className = "session-when";
      when.textContent = "Signed in " + agoLabel(session.createdAt).replace(/^Today/, "today").replace(/^Yesterday/, "yesterday");
      copy.append(device, when);
      row.append(dot, copy);
      if (session.current) {
        const tag = document.createElement("span");
        tag.className = "session-tag";
        tag.textContent = "This device";
        row.append(tag);
      } else {
        const out = document.createElement("button");
        out.type = "button";
        out.className = "text-btn";
        out.textContent = "Sign out";
        out.addEventListener("click", async () => {
          setBusy(out, true);
          try {
            await api("/api/sessions/" + session.id, { method: "DELETE" });
            await loadSessions();
          } catch (err) {
            setBusy(out, false);
            if (!gone(err)) showError(err.message);
          }
        });
        row.append(out);
      }
      box.append(row);
    });
  }

  async function loadSessions() {
    const data = await api("/api/sessions");
    paintSessions(data.sessions || []);
  }

  nameForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    const button = nameForm.querySelector("button");
    setBusy(button, true);
    try {
      await api("/api/profile/name", { method: "PATCH", body: { name: nameForm.name.value } });
      await loadProfile();
      button.textContent = "Saved";
      setTimeout(() => { button.textContent = "Save"; }, 1600);
    } catch (err) {
      if (!gone(err)) showError(err.message);
    } finally {
      setBusy(button, false);
    }
  });

  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    passwordNote.hidden = true;
    const current = passwordForm.current.value;
    const password = passwordForm.password.value;
    if (!current) {
      showError("Enter your current password.");
      return;
    }
    if (Array.from(password).length < 8) {
      showError("Password: at least 8 characters.");
      return;
    }
    if (weakPassword(password)) {
      showError("Password: at least one letter and one digit.");
      return;
    }
    if (passwordForm.repeat && passwordForm.repeat.value !== password) {
      showError("The new passwords do not match.");
      return;
    }
    const button = passwordForm.querySelector("button");
    setBusy(button, true);
    try {
      await api("/api/password/change", { method: "POST", body: { current, password } });
      passwordForm.reset();
      passwordNote.textContent = "Password changed. Other devices were signed out.";
      passwordNote.hidden = false;
      await loadSessions();
    } catch (err) {
      if (!gone(err)) showError(err.message);
    } finally {
      setBusy(button, false);
    }
  });

  othersButton.addEventListener("click", async () => {
    setBusy(othersButton, true);
    try {
      await api("/api/sessions", { method: "DELETE" });
      await loadSessions();
    } catch (err) {
      if (!gone(err)) showError(err.message);
    } finally {
      setBusy(othersButton, false);
    }
  });

  deleteOpen.addEventListener("click", () => {
    deleteForm.hidden = false;
    deleteOpen.hidden = true;
    deleteForm.password.focus();
  });
  deleteForm.querySelector(".delete-cancel").addEventListener("click", () => {
    deleteForm.reset();
    deleteForm.hidden = true;
    deleteOpen.hidden = false;
  });
  deleteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    if (!deleteForm.password.value) {
      showError("Type your password to confirm.");
      return;
    }
    const button = deleteForm.querySelector("button[type=submit]");
    setBusy(button, true);
    try {
      await api("/api/me", { method: "DELETE", body: { password: deleteForm.password.value } });
      location.replace("login.html");
    } catch (err) {
      setBusy(button, false);
      if (!gone(err)) showError(err.message);
    }
  });

  bindTabs(".settings-link", (name) => {
    clearError();
    if (name === "sessions") loadSessions().catch(fail);
  });

  const fail = (err) => {
    if (!gone(err)) showError(err.message);
  };
  loadProfile().catch(fail);
  loadSessions().catch(fail);
}

function bindTabs(selector, onShow) {
  const tabs = [...document.querySelectorAll(selector)];
  if (!tabs.length) return;
  const names = tabs.map((tab) => tab.dataset.tab);
  const vertical = tabs[0].parentElement.getAttribute("aria-orientation") === "vertical";
  tabs.forEach((tab) => {
    tab.id = "tab-" + tab.dataset.tab;
    const panel = document.querySelector('[data-panel="' + tab.dataset.tab + '"]');
    if (panel) {
      panel.id = "panel-" + tab.dataset.tab;
      panel.setAttribute("aria-labelledby", tab.id);
      tab.setAttribute("aria-controls", panel.id);
    }
  });
  const show = (name, focus) => {
    const current = names.includes(name) ? name : names[0];
    tabs.forEach((tab) => {
      const on = tab.dataset.tab === current;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.classList.toggle("is-active", on);
      if (on && focus) tab.focus();
    });
    document.querySelectorAll("[data-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.panel !== current;
    });
    if (onShow) onShow(current);
  };
  const go = (name, focus) => {
    if (location.hash.slice(1) !== name) history.pushState(null, "", "#" + name);
    show(name, focus);
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => go(tab.dataset.tab, false));
    tab.addEventListener("keydown", (event) => {
      const back = vertical ? "ArrowUp" : "ArrowLeft";
      const next = vertical ? "ArrowDown" : "ArrowRight";
      let target = -1;
      if (event.key === next) target = (index + 1) % tabs.length;
      else if (event.key === back) target = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = tabs.length - 1;
      if (target < 0) return;
      event.preventDefault();
      go(tabs[target].dataset.tab, true);
    });
  });
  window.addEventListener("popstate", () => show(location.hash.slice(1), false));
  show(location.hash.slice(1), false);
}

function bindAccountMail(user) {
  const form = document.querySelector(".account-mail");
  if (!form) return;
  const note = document.querySelector(".account-mail-note");
  form.email.value = user.email || "";
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    note.hidden = true;
    const email = form.email.value.trim();
    if (email !== "" && (!email.includes("@") || email.length < 6)) {
      showError("Enter an email address.");
      return;
    }
    const button = form.querySelector("button");
    setBusy(button, true);
    try {
      const data = await api("/api/me", { method: "PATCH", body: { email } });
      form.email.value = data.email || "";
      note.textContent = data.email ? "Address saved. The Thursday letter will come here." : "Address removed.";
      note.hidden = false;
    } catch (err) {
      showError(err.message);
    } finally {
      setBusy(button, false);
    }
  });
}

function bindForgot() {
  const form = document.querySelector("form");
  const notice = document.querySelector(".notice");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    notice.hidden = true;
    const email = form.email.value.trim();
    if (!email.includes("@") || email.length < 6) {
      showError("Enter an email address.");
      return;
    }
    const button = form.querySelector("button");
    setBusy(button, true);
    try {
      const data = await api("/api/password/forgot", { method: "POST", body: { email } });
      notice.textContent = data.message || "If that address exists, the letter has been sent.";
      notice.hidden = false;
    } catch (err) {
      showError(err.message);
    } finally {
      setBusy(button, false);
    }
  });
}

function bindReset() {
  const form = document.querySelector("form");
  const token = new URLSearchParams(location.search).get("token") || "";
  if (!token) showError("This link has expired. Request a new one.");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    const password = form.password.value;
    if (Array.from(password).length < 8) {
      showError("Password: at least 8 characters.");
      return;
    }
    if (weakPassword(password)) {
      showError("Password: at least one letter and one digit.");
      return;
    }
    const button = form.querySelector("button");
    setBusy(button, true);
    try {
      await api("/api/password/reset", { method: "POST", body: { token, password } });
      location.href = "login.html";
    } catch (err) {
      setBusy(button, false);
      showError(err.message);
    }
  });
}

function bindSearch() {
  const form = document.querySelector(".search-form");
  const hint = document.querySelector(".hint");
  const hits = document.querySelector(".hits");
  const manualForm = document.querySelector(".manual");
  const manualLead = document.querySelector(".manual-lead");
  const manualOpen = document.querySelector(".manual-open");
  let openId = "";
  let timer = 0;
  let seq = 0;
  let queued = new Set();
  const discover = document.querySelector(".discover");
  const discoverList = discover.querySelector(".pick-list");

  function paintDiscover(cards) {
    paintPicks(discoverList, cards);
    discover.hidden = (cards || []).length === 0 || Array.from(form.q.value.trim()).length >= 2;
  }

  const tries = document.querySelector(".tries");
  if (tries) {
    tries.querySelectorAll(".try").forEach((button) => button.remove());
    pickTries(4).forEach((query) => {
      const button = document.createElement("button");
      button.className = "try";
      button.type = "button";
      button.textContent = query;
      tries.append(button);
    });
  }
  document.querySelectorAll(".try").forEach((button) => {
    button.addEventListener("click", () => {
      form.q.value = button.textContent;
      clearTimeout(timer);
      runSearch(true);
    });
  });

  api("/api/queue").then((data) => {
    queued = new Set((data.items || []).map((item) => item.titleId));
    if ((data.suggestions || []).length) {
      paintDiscover(data.suggestions);
    } else {
      discover.querySelector("h2").textContent = "Start with one of these";
      fetchFeatured().then(paintDiscover).catch(() => {});
    }
    hits.querySelectorAll("[data-add]").forEach((button) => {
      if (queued.has(Number(button.dataset.add))) markQueued(button);
    });
  }).catch((err) => {
    if (!gone(err)) showError(err.message);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(timer);
    runSearch(true);
  });

  form.q.addEventListener("input", () => {
    clearTimeout(timer);
    seq += 1;
    setBusy(form.querySelector("button"), false);
    hits.replaceChildren();
    clearFilters();
    hideManual();
    clearError();
    timer = setTimeout(() => runSearch(false), 220);
  });

  hits.addEventListener("click", async (event) => {
    const whole = event.target.closest("[data-whole]");
    if (whole) {
      try {
        await api("/api/queue", { method: "POST", body: { titleId: Number(whole.dataset.whole), whole: true } });
        markQueued(whole);
      } catch (err) {
        if (gone(err)) return;
        if (err.code === "ALREADY_IN_QUEUE") markQueued(whole);
        showError(err.message);
      }
      return;
    }
    const add = event.target.closest("[data-add]");
    if (add) {
      const titleId = Number(add.dataset.add);
      try {
        await api("/api/queue", { method: "POST", body: { titleId } });
        queued.add(titleId);
        markQueued(add);
      } catch (err) {
        if (gone(err)) return;
        if (err.code === "ALREADY_IN_QUEUE") {
          queued.add(titleId);
          markQueued(add);
        }
        showError(err.message);
      }
      return;
    }
    const main = event.target.closest(".hit-main");
    if (!main) return;
    const hit = main.closest(".hit");
    const id = hit.dataset.id;
    hits.querySelectorAll(".hit").forEach((node) => {
      if (node !== hit) {
        node.classList.remove("open");
        node.querySelector(".fold").inert = true;
      }
    });
    const willOpen = openId !== id;
    hit.classList.toggle("open", willOpen);
    hit.querySelector(".fold").inert = !willOpen;
    openId = willOpen ? id : "";
  });

  function hideManual() {
    manualForm.hidden = true;
    manualOpen.hidden = true;
  }

  function showManual(lead) {
    manualLead.textContent = lead;
    manualForm.hidden = false;
    manualOpen.hidden = true;
  }

  function offerManual() {
    if (!manualForm.hidden) {
      manualOpen.hidden = true;
      return;
    }
    manualOpen.hidden = false;
  }

  manualOpen.addEventListener("click", () => {
    showManual("Year, episode count, and minutes per episode. A film is one episode.");
  });

  manualForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    const name = form.q.value.trim();
    const year = readCount(manualForm.year.value);
    const episodes = readCount(manualForm.episodes.value);
    const average = readCount(manualForm.average.value);
    if (Array.from(name).length < 2 || Array.from(name).length > 120) {
      showError("Title: 2 to 120 characters.");
      return;
    }
    if (year == null || year < 1888 || year > 2100) {
      showError("Year: from 1888 to 2100.");
      return;
    }
    if (episodes == null || episodes < 1 || episodes > 500) {
      showError("Episodes: from 1 to 500.");
      return;
    }
    if (average == null || average < 1 || average > 1440) {
      showError("Episode length: from 1 to 1440 minutes.");
      return;
    }
    const button = manualForm.querySelector("button");
    setBusy(button, true);
    try {
      const card = await api("/api/titles", {
        method: "POST",
        body: { name, year, episodeCount: episodes, averageMinutes: average },
      });
      const item = mapCard(card);
      hits.prepend(renderHit(item, queued.has(item.titleId), 0));
      manualForm.reset();
      manualForm.hidden = true;
      manualOpen.hidden = false;
    } catch (err) {
      if (!gone(err)) showError(err.message);
    } finally {
      setBusy(button, false);
    }
  });

  function clearFilters() {
    const box = document.querySelector(".filters");
    box.replaceChildren();
    box.hidden = true;
  }

  let moreGenres = null;

  function paintFilters(cards) {
    const box = document.querySelector(".filters");
    const counts = new Map();
    cards.forEach((card) => {
      (card.genres || []).forEach((genre) => {
        if (genre) counts.set(genre, (counts.get(genre) || 0) + 1);
      });
    });
    const genres = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b));
    box.replaceChildren();
    moreGenres = null;
    if (cards.length < 2) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const chips = document.createElement("div");
    chips.className = "filter-chips";
    if (genres.length >= 2) {
      ["", ...genres.slice(0, 4)].forEach((genre) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter";
        button.dataset.genre = genre;
        button.textContent = genre || "All";
        button.setAttribute("aria-pressed", String(genre === ""));
        button.addEventListener("click", () => applyGenre(genre));
        chips.append(button);
      });
      if (genres.length > 4) {
        moreGenres = dropdown({
          kind: "select",
          className: "genre-more",
          items: genres.slice(4).map((genre) => ({ value: genre, label: genre })),
          placeholder: "More genres",
          onSelect: (genre) => applyGenre(genre),
        });
        chips.append(moreGenres.el);
      }
    }
    const sort = dropdown({
      kind: "select",
      align: "end",
      className: "filter-sort",
      prefix: "Sort: ",
      value: "relevance",
      items: [
        { value: "relevance", label: "Relevance" },
        { value: "rating", label: "Rating" },
        { value: "newest", label: "Newest" },
        { value: "shortest", label: "Shortest" },
      ],
      onSelect: (order) => sortHits(order),
    });
    box.append(chips, sort.el);
  }

  function sortHits(order) {
    const nodes = [...hits.querySelectorAll(".hit")];
    const num = (node, key) => Number(node.dataset[key]) || 0;
    nodes.sort((a, b) => {
      if (order === "rating") return num(b, "rating") - num(a, "rating") || num(a, "order") - num(b, "order");
      if (order === "newest") return num(b, "year") - num(a, "year") || num(a, "order") - num(b, "order");
      if (order === "shortest") {
        const minutes = (node) => num(node, "minutes") || Number.MAX_SAFE_INTEGER;
        return minutes(a) - minutes(b) || num(a, "order") - num(b, "order");
      }
      return num(a, "order") - num(b, "order");
    });
    nodes.forEach((node) => hits.append(node));
  }

  function applyGenre(genre) {
    const box = document.querySelector(".filters");
    box.querySelectorAll(".filter").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.genre === genre));
    });
    if (moreGenres) {
      const inMore = genre !== "" && !box.querySelector('.filter[data-genre="' + CSS.escape(genre) + '"]');
      moreGenres.setValue(inMore ? genre : undefined);
      moreGenres.button.classList.toggle("is-active", inMore);
    }
    hits.querySelectorAll(".hit").forEach((hit) => {
      const list = (hit.dataset.genres || "").split(",").filter(Boolean);
      hit.hidden = genre !== "" && !list.includes(genre);
    });
  }

  function markQueued(button) {
    const mark = document.createElement("span");
    mark.className = "queued";
    mark.textContent = "In the queue";
    button.replaceWith(mark);
  }

  async function runSearch(fromSubmit) {
    const query = form.q.value.trim();
    const token = ++seq;
    if (Array.from(query).length < 2) {
      hits.replaceChildren();
      clearFilters();
      openId = "";
      hideManual();
      hint.hidden = true;
      discover.hidden = discoverList.children.length === 0;
      if (fromSubmit) showError("Enter at least two characters.");
      else clearError();
      return;
    }
    clearError();
    hint.hidden = true;
    discover.hidden = true;
    hideManual();
    clearFilters();
    showSkeletons();
    const button = form.querySelector("button");
    setBusy(button, true);
    try {
      const data = await api("/api/titles?q=" + encodeURIComponent(query));
      if (token !== seq) return;
      hits.replaceChildren();
      openId = "";
      const titles = data.titles || [];
      titles.forEach((card, index) => {
        const item = mapCard(card);
        hits.append(renderHit(item, queued.has(item.titleId), index));
      });
      paintFilters(titles);
      if ((data.titles || []).length) offerManual();
      else showManual("Not in the catalog. Year, episode count, and minutes per episode. A film is one episode.");
    } catch (err) {
      if (token !== seq) return;
      hits.replaceChildren();
      clearFilters();
      if (gone(err)) return;
      if (err.code === "TITLE_NOT_FOUND") {
        clearError();
        showManual("Not in the catalog. Year, episode count, and minutes per episode. A film is one episode.");
        return;
      }
      showError(err.message);
      if (err.code === "CATALOG_UNAVAILABLE") {
        showManual("The catalog did not answer. You can add your own card: year, episode count, and minutes per episode.");
      }
    } finally {
      if (token === seq) setBusy(button, false);
    }
  }

  function showSkeletons() {
    hits.replaceChildren();
    for (let i = 0; i < 4; i += 1) {
      const row = document.createElement("div");
      row.className = "hit skeleton";
      row.innerHTML = '<span class="sk poster"></span><span class="sk-copy"><span class="sk sk-title"></span><span class="sk sk-meta"></span></span>';
      hits.append(row);
    }
  }

  function renderHit(item, isQueued, index) {
    const hit = document.createElement("article");
    hit.className = "hit";
    hit.dataset.id = item.id;
    hit.dataset.genres = (item.genres || []).join(",");
    hit.dataset.order = index;
    hit.dataset.rating = item.rating || 0;
    hit.dataset.year = item.year || 0;
    hit.dataset.minutes = item.episodes > 0 && item.average > 0 ? item.episodes * item.average : 0;
    hit.style.animationDelay = Math.min(index, 8) * 30 + "ms";
    hit.innerHTML = `
      <button class="hit-main" type="button">
        <span class="hit-copy">
          <span class="hit-name"></span>
          <span class="hit-meta"></span>
        </span>
      </button>
      <div class="fold"><div class="fold-inner"></div></div>`;
    hit.querySelector(".fold").inert = true;
    hit.querySelector(".hit-main").prepend(posterNode(item));
    hit.querySelector(".hit-name").textContent = item.name;
    hit.querySelector(".hit-meta").textContent = item.assembling
      ? (item.year ? item.year + " · " : "") + "assembling"
      : [item.year || "", kindOf(item)].filter(Boolean).join(" · ");
    mountDetail(hit.querySelector(".fold-inner"), item, isQueued);
    return hit;
  }
}

function bindQueue() {
  const page = document.querySelector(".page");
  const list = document.querySelector(".queue");
  const plan = document.querySelector(".plan");
  const form = document.querySelector(".time");
  const rhythmForm = document.querySelector(".rhythm");
  const rhythmLine = document.querySelector(".rhythm-line");
  const heroDates = document.querySelector(".hero-dates");
  const heroTotal = document.querySelector(".hero-total");
  const letterLine = document.querySelector(".letter");
  const picks = document.querySelector(".picks");
  const pickList = document.querySelector(".pick-list");
  const summary = document.querySelector(".summary");
  const shelf = document.querySelector(".shelf");
  const startOpen = document.querySelector(".start-open");
  const shelfError = document.querySelector(".shelf-error");
  let items = [];
  let featured = null;
  let featuredLoad = null;
  let drag = null;
  let openShelf = "";
  let undoTimer = 0;
  let undone = null;
  let busy = false;
  let planTimer = 0;
  let planRequest = 0;
  let markingPlan = false;
  let paceBusy = false;
  let weekRequest = 0;
  let scheduleDirty = false;
  const zone = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const scheduleFields = rhythmForm.querySelector(".schedule-fields");
  days.forEach((day, index) => {
    const row = document.createElement("fieldset");
    row.className = "schedule-field";
    row.innerHTML = `<legend>${day}</legend>
      <label>Hours<input name="h${index}" inputmode="numeric" placeholder="0" autocomplete="off"></label>
      <label>Minutes<input name="m${index}" inputmode="numeric" placeholder="0" autocomplete="off"></label>`;
    scheduleFields.append(row);
  });
  let rhythm = null;
  let letterText = "";
  let suggestions = [];
  let tonightTouched = false;
  let evening = null;
  let extras = [];
  let windowMinutes = 0;
  let planView = "today";
  let marked = false;
  const optionsDate = new Date();
  const startPicker = dropdown({
    kind: "select",
    className: "start-picker",
    placeholder: "Any time",
    value: readStart(),
    items: startOptions(optionsDate),
    onSelect: (value) => {
      try {
        sessionStorage.setItem("gloaming.start", value);
      } catch (err) {
        /* the start time just won't survive a reload */
      }
      if (plan.classList.contains("open") && evening) paintEvening(false);
    },
  });
  form.querySelector(".start-slot").append(startPicker.el);

  function queueMinutes(rows) {
    return rows.reduce((sum, item) => sum + (item.remainingMinutes || (known(item) ? item.episodes * item.average : 0)), 0);
  }

  function summaryText(rows) {
    const minutes = queueMinutes(rows);
    const unknown = rows.filter(runtimeUnknown).length;
    let text = rows.length + " " + plural(rows.length, "title", "titles");
    if (unknown > 0) text += " · " + unknown + " with no runtime";
    const free = readFree(form);
    if (free > 0 && minutes > 0) {
      const ratio = minutes / free;
      if (ratio < 0.5) text += " · shorter than one sitting like this";
      else {
        const sittings = Math.max(1, Math.round(ratio));
        text += sittings === 1
          ? " · about one sitting like this"
          : " · about " + sittings + " sittings like this";
      }
    }
    return text;
  }

  function showRhythm(parts) {
    if (typeof parts === "string") parts = { text: parts };
    const tiles = (parts && parts.tiles) || [];
    rhythmLine.textContent = (parts && parts.text) || "";
    heroDates.replaceChildren();
    tiles.forEach((tile) => {
      const box = document.createElement("div");
      box.className = "date-tile";
      [["date-label", tile.label], ["date-big", tile.big], ["date-small", tile.small], ["date-name", tile.name]].forEach(([cls, text]) => {
        const line = document.createElement("span");
        line.className = cls;
        line.textContent = text;
        box.append(line);
      });
      heroDates.append(box);
    });
    heroDates.hidden = tiles.length === 0;
  }

  function showTotal() {
    const minutes = queueMinutes(items);
    heroTotal.textContent = "";
    if (minutes <= 0) {
      heroTotal.textContent = "No runtime yet";
    } else {
      formatMinutes(minutes).split(" ").forEach((part) => {
        const span = document.createElement("span");
        span.className = /^\d/.test(part) ? "total-num" : "total-unit";
        span.textContent = part;
        heroTotal.append(span);
      });
    }
    summary.textContent = items.length ? summaryText(items) : "";
  }

  function render(skipFlipId) {
    page.classList.toggle("is-empty", items.length === 0);
    showTotal();
    showRhythm(items.length && rhythm ? rhythmParts(items, rhythm) : "");
    if (letterLine) {
      letterLine.hidden = letterText === "";
      letterLine.textContent = letterText ? "Letter: " + letterText : "";
    }
    if (picks && pickList) {
      paintPicks(pickList, suggestions);
      picks.hidden = suggestions.length === 0;
    }
    list.replaceChildren();
    items.forEach((item, index) => {
      const row = document.createElement("li");
      row.className = "q-item";
      if (!known(item)) row.classList.add("unknown");
      if (String(item.id) === String(skipFlipId)) row.classList.add("lifting");
      row.dataset.id = item.id;
      const total = item.remainingMinutes || item.episodes * item.average;
      const length = total > 0 ? formatMinutes(total) : (item.totalEpisodes > 0 && item.episodes === 0 ? "all episodes watched" : "runtime unknown");
      const series = item.kind === "series" && item.totalEpisodes > 0;
      const meta = series
        ? (item.episodes > 0 ? item.episodes + " of " + item.totalEpisodes + " episodes left" : "all episodes watched")
        : (kindOf(item) === "film" ? "film" : "");
      row.innerHTML = `
        <button class="grip" type="button" aria-label="Drag"><span></span></button>
        <div class="q-main">
          <a class="q-open">
            <div class="hit-name"></div>
            <div class="hit-meta"></div>
          </a>
        </div>
        <div class="q-side">
          <div class="q-time"></div>
          <div class="q-actions"></div>
        </div>`;
      const time = row.querySelector(".q-time");
      if (total > 0) {
        formatMinutes(total).split(" ").forEach((part) => {
          const span = document.createElement("span");
          span.className = /^\d/.test(part) ? "q-num" : "q-unit";
          span.textContent = part;
          time.append(span);
        });
        const tail = document.createElement("span");
        tail.className = "q-left";
        tail.textContent = "left";
        time.append(tail);
      } else if (item.totalEpisodes > 0 && item.episodes === 0) {
        time.classList.add("q-time-done");
        time.textContent = "Finished";
      } else {
        time.classList.add("q-time-none");
        time.textContent = "runtime unknown";
      }
      const href = "title.html?id=" + item.titleId + (item.seasonNumber ? "&season=" + item.seasonNumber : "");
      const posterLink = document.createElement("a");
      posterLink.className = "q-poster";
      posterLink.href = href;
      posterLink.tabIndex = -1;
      if (item.seasonPoster && item.seasonPoster !== item.poster) {
        posterLink.classList.add("stack");
        posterLink.append(posterNode(item, "stack-back"), posterNode(Object.assign({}, item, { poster: item.seasonPoster }), "stack-front"));
      } else {
        posterLink.append(posterNode(item));
      }
      row.querySelector(".grip").after(posterLink);
      row.querySelector(".q-open").href = href;
      row.querySelector(".hit-name").textContent = item.name;
      row.querySelector(".hit-meta").textContent = meta;
      if (series) {
        const bar = document.createElement("span");
        bar.className = "q-progress" + (item.episodes === 0 ? " is-full" : "");
        const fill = document.createElement("span");
        fill.style.width = Math.round(((item.totalEpisodes - item.episodes) / item.totalEpisodes) * 100) + "%";
        bar.append(fill);
        row.querySelector(".q-open").append(bar);
      }
      if (series && item.next) {
        const next = document.createElement("div");
        next.className = "q-next";
        const label = document.createElement("span");
        label.className = "q-next-name";
        label.textContent = "Next · E" + item.next.number + (item.next.name ? " · " + item.next.name : "");
        const done = document.createElement("button");
        done.type = "button";
        done.className = "q-next-done";
        done.dataset.watch = item.next.id;
        done.textContent = "Watched";
        next.append(label, done);
        row.querySelector(".q-main").append(next);
      }
      const first = index === 0;
      const last = index === items.length - 1;
      const trigger = document.createElement("button");
      trigger.className = "icon-btn q-more";
      trigger.setAttribute("aria-label", "Actions for " + item.name);
      trigger.innerHTML = "<span></span><span></span><span></span>";
      const menuItems = [
        { label: "Move up", data: { dir: "up" }, disabled: first },
        { label: "Move down", data: { dir: "down" }, disabled: last },
        { label: "Move to top", data: { dir: "top" }, disabled: first },
        { label: "Move to bottom", data: { dir: "bottom" }, disabled: last },
      ];
      if (series && item.episodes > 0) {
        menuItems.push({ divider: true }, { label: "Mark season watched", hint: item.episodes + " left", data: { dir: "season" } });
      }
      menuItems.push({ divider: true }, { label: "Remove from queue", data: { dir: "remove" }, danger: true });
      row.querySelector(".q-actions").append(dropdown({ kind: "menu", align: "end", trigger, items: menuItems }).el);
      list.append(row);
    });
    if (items.length === 0) {
      openShelf = "";
      if (featured) paintShelf();
      else loadFeatured();
    }
  }

  function flip(first) {
    if (reduce) return;
    [...list.children].forEach((node) => {
      const before = first.get(node.dataset.id);
      if (!before) return;
      const after = node.getBoundingClientRect();
      const dy = before.top - after.top;
      if (!dy) return;
      node.animate(
        [{ transform: "translateY(" + dy + "px)" }, { transform: "translateY(0)" }],
        { duration: 220, easing: EASE }
      );
    });
  }

  function paintShelf() {
    shelf.replaceChildren();
    shelfError.hidden = true;
    featured.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "shelf-card";
      card.dataset.shelf = item.titleId;
      card.append(posterNode(item, "poster-shelf"));
      const name = document.createElement("span");
      name.className = "shelf-name";
      name.textContent = item.name;
      card.append(name);
      shelf.append(card);
    });
    startOpen.replaceChildren();
    startOpen.hidden = true;
  }

  function showShelfSkeletons() {
    shelf.replaceChildren();
    shelfError.hidden = true;
    for (let i = 0; i < featuredQueries.length; i += 1) {
      const card = document.createElement("div");
      card.className = "shelf-card";
      const bone = document.createElement("span");
      bone.className = "sk poster poster-shelf";
      card.append(bone);
      shelf.append(card);
    }
  }

  function loadFeatured() {
    if (featuredLoad) return featuredLoad;
    showShelfSkeletons();
    featuredLoad = fetchFeatured().then((cards) => {
      featured = cards;
      if (items.length === 0) paintShelf();
    }).catch((err) => {
      featured = [];
      shelf.replaceChildren();
      if (gone(err)) return;
      shelfError.hidden = false;
      shelfError.textContent = err.message;
    });
    return featuredLoad;
  }

  function paintShelfDetail() {
    shelf.querySelectorAll(".shelf-card").forEach((card) => {
      const on = card.dataset.shelf === openShelf;
      card.classList.toggle("is-open", on);
      card.setAttribute("aria-expanded", on ? "true" : "false");
    });
    const item = openShelf && featured ? featured.find((card) => String(card.titleId) === openShelf) : null;
    startOpen.replaceChildren();
    if (!item) {
      startOpen.hidden = true;
      return;
    }
    startOpen.hidden = false;
    const queued = items.some((row) => String(row.titleId) === String(item.titleId));
    mountDetail(startOpen, item, queued);
  }

  async function reload() {
    const data = await api("/api/queue?tz=" + zone);
    items = (data.items || []).map(mapItem);
    rhythm = data.rhythm;
    letterText = data.letter || "";
    suggestions = data.suggestions || [];
    paintSchedule();
    if (!tonightTouched && rhythm.hasDates) setTonight(rhythm.dailyMinutes);
    render();
  }

  function paintSchedule() {
    const today = new Date();
    const weekday = (today.getDay() + 6) % 7;
    const localDate = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
    const overridden = rhythm.overrideDate === localDate;
    document.querySelector(".today-budget").textContent = rhythm.dailyMinutes
      ? formatMinutes(rhythm.dailyMinutes) + (overridden ? " · Today’s exception" : " on your schedule")
      : (overridden ? "Day off · Today’s exception" : rhythm.hasDates ? "Day off on your schedule" : "Choose how much time you have");
    document.querySelector(".clear-today").hidden = !overridden;
    const summary = document.querySelector(".schedule-summary");
    summary.replaceChildren();
    rhythm.weeklyMinutes.forEach((minutes, index) => {
      const row = document.createElement("li");
      if (index === weekday) row.setAttribute("aria-current", "date");
      const label = document.createElement("span");
      label.textContent = days[index].slice(0, 3);
      const value = document.createElement("strong");
      value.textContent = minutes ? formatMinutes(minutes) : "Off";
      row.append(label, value);
      summary.append(row);
      if (!scheduleDirty) setDayBudget(index, minutes);
    });
  }

  function setDayBudget(index, minutes) {
    rhythmForm.elements["h" + index].value = String(Math.floor(minutes / 60));
    rhythmForm.elements["m" + index].value = String(minutes % 60);
  }

  function dayBudget(index) {
    const hours = readCount(rhythmForm.elements["h" + index].value.trim() || "0");
    const minutes = readCount(rhythmForm.elements["m" + index].value.trim() || "0");
    if (hours == null || minutes == null || minutes > 59 || hours * 60 + minutes > 1440) return null;
    return hours * 60 + minutes;
  }

  function setTonight(total) {
    form.hours.value = String(Math.floor(total / 60));
    form.minutes.value = String(total % 60);
    paintPresets();
  }

  function paintPresets() {
    const total = readFree(form);
    form.querySelectorAll(".preset").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(Number(chip.dataset.minutes) === total));
    });
  }

  async function saveSchedule(body, button) {
    if (paceBusy) return;
    paceBusy = true;
    setBusy(button, true);
    clearError();
    const status = rhythmForm.querySelector(".schedule-status");
    status.textContent = "";
    try {
      await api("/api/rhythm?tz=" + zone, { method: "PATCH", body });
      if (body.weeklyMinutes) scheduleDirty = false;
      await reload();
      if (plan.classList.contains("open")) {
        if (planView === "week") await loadWeek();
        else if (!tonightTouched) await fillPlan(false);
      }
      if (body.weeklyMinutes) status.textContent = "Schedule saved.";
    } catch (err) {
      if (!gone(err)) showError(err.message);
    } finally {
      paceBusy = false;
      setBusy(button, false);
    }
  }

  async function shift(id, direction, steps) {
    const latest = await api("/api/queue/" + id + "?tz=" + zone, { method: "PATCH", body: { direction, steps } });
    items = (latest.items || []).map(mapItem);
    rhythm = latest.rhythm;
  }

  function hideUndo() {
    undone = null;
    clearTimeout(undoTimer);
    const toast = document.querySelector(".undo");
    toast.classList.remove("show");
    toast.inert = true;
  }

  function showUndo(item, index) {
    undone = { titleId: item.titleId, seasonId: item.seasonId, index, name: item.name };
    const toast = document.querySelector(".undo");
    toast.querySelector("p").textContent = "Removed “" + item.name + "”";
    toast.inert = false;
    toast.classList.add("show");
    clearTimeout(undoTimer);
    undoTimer = setTimeout(hideUndo, 4000);
  }

  function remove(id, row) {
    const index = items.findIndex((item) => String(item.id) === String(id));
    const item = items[index];
    const finish = async () => {
      busy = true;
      try {
        await api("/api/queue/" + id, { method: "DELETE" });
        await reload();
        if (item) showUndo(item, index);
      } catch (err) {
        if (!gone(err)) showError(err.message);
        try { await reload(); } catch { /* the alert already explains it */ }
      } finally {
        busy = false;
      }
      if (plan.classList.contains("open") && items.every((row) => String(row.id) !== String(id))) {
        fillPlan(false);
      }
    };
    if (reduce) {
      finish();
      return;
    }
    const height = row.offsetHeight;
    row.style.overflow = "hidden";
    const animation = row.animate(
      [
        { height: height + "px", opacity: 1, marginBottom: "8px" },
        { height: "0px", opacity: 0, marginBottom: "0px" },
      ],
      { duration: 200, easing: EASE }
    );
    animation.onfinish = finish;
  }

  function tonightPicks() {
    const base = evening ? evening.picks : [];
    let spent = base.reduce((sum, pick) => sum + pick.minutes, 0);
    const added = extras.map((pick) => {
      const placed = Object.assign({}, pick, { start: spent, extra: true });
      spent += pick.minutes;
      return placed;
    });
    return { all: base.concat(added), spent };
  }

  function pickLabel(pick) {
    return "E" + pick.number + (pick.name && pick.name !== pick.title ? " · " + pick.name : "");
  }

  function hint(text, actionLabel, onAction) {
    const row = document.createElement("div");
    row.className = "plan-hint";
    const copy = document.createElement("span");
    copy.textContent = text;
    row.append(copy);
    if (actionLabel) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "text-btn plan-hint-action";
      button.textContent = actionLabel;
      button.addEventListener("click", onAction);
      row.append(button);
    }
    return row;
  }

  function paintEvening(animate) {
    const { all, spent } = tonightPicks();
    const left = Math.max(0, windowMinutes - spent);
    const start = startMinutes(startPicker.value, optionsDate);
    const total = plan.querySelector(".plan-total");
    total.textContent = evening ? formatMinutes(windowMinutes) + (start == null ? "" : " · " + scheduledClock(start) + " → " + scheduledClock(start + spent)) : "";

    const track = plan.querySelector(".timebar-track");
    track.replaceChildren();
    let shade = 0;
    let lastQueue = null;
    all.forEach((pick) => {
      if (lastQueue !== null && pick.queueId !== lastQueue) shade = 1 - shade;
      lastQueue = pick.queueId;
      const seg = document.createElement("div");
      seg.className = "seg " + (pick.extra ? "filler" : shade ? "alt" : "full");
      seg.style.flexGrow = String(pick.minutes);
      seg.title = pick.title + " · " + pickLabel(pick) + " · " + formatMinutes(pick.minutes);
      if (pick.minutes / windowMinutes >= 0.16) {
        const label = document.createElement("span");
        label.textContent = "E" + pick.number;
        seg.append(label);
      }
      track.append(seg);
    });
    if (left > 0) {
      const rest = document.createElement("div");
      rest.className = "seg rest";
      rest.style.flexGrow = String(left);
      if (left / windowMinutes >= 0.18) {
        const label = document.createElement("span");
        label.textContent = formatMinutes(left) + " free";
        rest.append(label);
      }
      track.append(rest);
    }
    const bar = plan.querySelector(".timebar");
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", all.map((p) => p.title + " " + pickLabel(p)).join(", ") + (left ? ", " + formatMinutes(left) + " free" : ""));

    const lines = plan.querySelector(".plan-lines");
    lines.replaceChildren();
    all.forEach((pick, index) => {
      const row = document.createElement("li");
      row.className = "plan-line" + (pick.extra ? " is-extra" : "") + (marked ? " is-done" : "");
      if (animate && !reduce) row.style.animationDelay = Math.min(index, 8) * 40 + "ms";
      const when = document.createElement("span");
      when.className = "plan-when";
      when.textContent = start == null ? offsetLabel(pick.start) : scheduledClock(start + pick.start);
      const poster = posterNode({ name: pick.title, poster: pick.poster }, "poster-sm");
      const copy = document.createElement("span");
      copy.className = "plan-copy";
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = pick.title;
      const meta = document.createElement("span");
      meta.className = "plan-ep";
      meta.textContent = pickLabel(pick) + (pick.extra ? " · from later in the queue" : "");
      copy.append(name, meta);
      const minutes = document.createElement("span");
      minutes.className = "plan-min";
      minutes.textContent = formatMinutes(pick.minutes);
      row.append(when, poster, copy, minutes);
      lines.append(row);
    });

    const hints = plan.querySelector(".plan-hints");
    hints.replaceChildren();
    const over = evening && evening.overflow;
    if (evening && !all.length && !over) {
      hints.append(hint("Nothing in the queue has a runtime to lay out yet."));
    } else if (!all.length && over) {
      hints.append(hint(over.title + " · " + pickLabel(over) + " runs " + formatMinutes(over.minutes) + ", longer than this window.",
        "Make it " + formatMinutes(over.minutes), () => growWindow(over.minutes)));
    } else if (over && !extras.length) {
      hints.append(hint("Next up: " + over.title + " · " + pickLabel(over) + " (" + formatMinutes(over.minutes) + "). Fits if you stay " + formatMinutes(evening.extra) + " longer.",
        "Stay " + formatMinutes(evening.extra) + " longer", () => growWindow(windowMinutes + evening.extra)));
    }
    if (evening && left > 0) {
      const taken = new Set(extras.map((pick) => pick.queueId));
      evening.fillers.filter((pick) => !taken.has(pick.queueId) && pick.minutes <= left).forEach((pick) => {
        hints.append(hint("Fill " + formatMinutes(left) + " with " + pick.title + " · " + pickLabel(pick) + " (" + formatMinutes(pick.minutes) + ")",
          "Add", () => {
            extras.push(pick);
            paintEvening(false);
          }));
      });
      if (!over && all.length) hints.append(hint("That is everything left in the queue."));
    }
    if (all.length && left === 0) hints.append(hint("The window is full."));

    const done = plan.querySelector(".plan-done");
    done.hidden = all.length === 0;
    done.disabled = marked || markingPlan;
    done.textContent = marked ? "Marked as watched" : "Mark as watched";
    if (!marked) plan.querySelector(".plan-note").textContent = all.length ? all.length + " " + plural(all.length, "episode", "episodes") + " · " + formatMinutes(spent) : "";
  }

  function growWindow(total) {
    tonightTouched = true;
    setTonight(Math.min(total, 7 * 24 * 60));
    fillPlan(false);
  }

  function invalidatePlan() {
    clearTimeout(planTimer);
    planRequest += 1;
    evening = null;
    extras = [];
    marked = false;
    windowMinutes = 0;
    paintEvening(false);
  }

  async function fillPlan(animateLines) {
    invalidatePlan();
    const request = planRequest;
    const time = readTime(form);
    if (!time || readFree(form) <= 0) {
      showError("Enter free time within seven days.");
      return;
    }
    try {
      const result = await api("/api/plan", { method: "POST", body: time });
      if (request !== planRequest) return;
      clearError();
      evening = result.evening;
      windowMinutes = time.hours * 60 + time.minutes;
      paintEvening(animateLines);
      plan.classList.add("open");
      plan.inert = false;
      if (planView === "week") loadWeek();
    } catch (err) {
      if (request === planRequest && !gone(err)) showError(err.message);
    }
  }

  async function loadWeek() {
    const request = ++weekRequest;
    try {
      const data = await api("/api/week?tz=" + zone);
      if (request === weekRequest) paintWeek(data);
    } catch (err) {
      if (request === weekRequest && !gone(err)) showError(err.message);
    }
  }

  function paintWeek(data) {
    const box = plan.querySelector(".week");
    const note = plan.querySelector(".week-note");
    box.replaceChildren();
    data.days.forEach((day) => {
      const date = parseDay(day.date);
      const row = document.createElement("li");
      row.className = "week-day" + (day.picks.length ? "" : " is-free");
      const head = document.createElement("div");
      head.className = "week-head";
      const name = document.createElement("span");
      name.className = "week-name";
      name.textContent = day.offset === 0 ? "Today" : day.offset === 1 ? "Tomorrow" : weekdayLong.format(date);
      const when = document.createElement("span");
      when.className = "week-date";
      when.textContent = dayShort.format(date);
      const amount = document.createElement("span");
      amount.className = "week-min";
      amount.textContent = day.budget ? formatMinutes(day.minutes) + " / " + formatMinutes(day.budget) : "Day off";
      head.append(name, when, amount);
      const meter = document.createElement("span");
      meter.className = "week-meter";
      const fill = document.createElement("span");
      fill.style.width = (day.budget ? Math.min(100, Math.round((day.minutes / day.budget) * 100)) : 0) + "%";
      if (day.minutes > day.budget) {
        fill.classList.add("is-over");
        amount.textContent += " · Over budget";
      }
      meter.append(fill);
      row.append(head, meter);
      const groups = [];
      day.picks.forEach((pick) => {
        const last = groups[groups.length - 1];
        if (last && last.queueId === pick.queueId) {
          last.numbers.push(pick.number);
          last.minutes += pick.minutes;
        } else {
          groups.push({ queueId: pick.queueId, title: pick.title, poster: pick.poster, numbers: [pick.number], minutes: pick.minutes });
        }
      });
      if (!groups.length) {
        const free = document.createElement("p");
        free.className = "week-free";
        free.textContent = day.budget ? "Nothing scheduled" : "No viewing scheduled";
        row.append(free);
      }
      groups.forEach((group) => {
        const line = document.createElement("div");
        line.className = "week-line";
        line.append(posterNode({ name: group.title, poster: group.poster }, "poster-sm"));
        const copy = document.createElement("span");
        copy.className = "plan-copy";
        const title = document.createElement("span");
        title.className = "name";
        title.textContent = group.title;
        const eps = document.createElement("span");
        eps.className = "plan-ep";
        eps.textContent = episodeRange(group.numbers) + " · " + group.numbers.length + " " + plural(group.numbers.length, "episode", "episodes");
        copy.append(title, eps);
        const minutes = document.createElement("span");
        minutes.className = "plan-min";
        minutes.textContent = formatMinutes(group.minutes);
        line.append(copy, minutes);
        row.append(line);
      });
      box.append(row);
    });
    note.textContent = "Episodes stay whole and follow queue order.";
  }

  const planTabs = [...plan.querySelectorAll(".plan-tab")];
  planTabs.forEach((tab, index) => {
    tab.addEventListener("keydown", (event) => {
      const target = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
      if (target == null) return;
      event.preventDefault();
      planTabs[target].click();
      planTabs[target].focus();
    });
    tab.addEventListener("click", () => {
      planView = tab.dataset.view;
      planTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      plan.querySelectorAll(".plan-view").forEach((view) => {
        view.hidden = view.dataset.view !== planView;
      });
      if (planView === "week") loadWeek();
    });
  });

  plan.querySelector(".plan-done").addEventListener("click", async () => {
    const { all } = tonightPicks();
    if (!all.length || marked || markingPlan || busy) return;
    const request = planRequest;
    const button = plan.querySelector(".plan-done");
    busy = true;
    markingPlan = true;
    setBusy(button, true);
    try {
      await api("/api/episodes/watched", { method: "POST", body: { ids: all.map((pick) => pick.episodeId), watched: true, sitting: true } });
      await reload();
      if (request === planRequest) {
        marked = true;
        plan.querySelector(".plan-note").textContent = "Marked " + all.length + " " + plural(all.length, "episode", "episodes") + ". Enjoy.";
      } else if (plan.classList.contains("open") && readFree(form) > 0) {
        await fillPlan(false);
      }
    } catch (err) {
      if (!gone(err)) showError(err.message);
    } finally {
      markingPlan = false;
      busy = false;
      setBusy(button, false);
      paintEvening(false);
    }
  });

  form.querySelectorAll(".preset").forEach((chip) => {
    chip.addEventListener("click", () => {
      tonightTouched = true;
      setTonight(Number(chip.dataset.minutes));
      if (planView === "week") planTabs[0].click();
      fillPlan(!plan.classList.contains("open"));
    });
  });

  rhythmForm.addEventListener("input", () => { scheduleDirty = true; });
  rhythmForm.querySelectorAll("[data-template]").forEach((button) => {
    button.addEventListener("click", () => {
      scheduleDirty = true;
      const weekday = dayBudget(0) || 40;
      const weekend = dayBudget(5) || 120;
      days.forEach((_, index) => setDayBudget(index, button.dataset.template === "uniform" || index < 5 ? weekday : weekend));
    });
  });

  rhythmForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const weeklyMinutes = days.map((_, index) => dayBudget(index));
    if (weeklyMinutes.includes(null)) {
      rhythmForm.querySelector(".schedule-status").textContent = "Enter up to 24 hours per day and 0–59 minutes.";
      return;
    }
    saveSchedule({ weeklyMinutes }, event.submitter || rhythmForm.querySelector('[type="submit"]'));
  });

  document.querySelector(".apply-today").addEventListener("click", (event) => {
    const time = readTime(form);
    const minutes = time && time.hours >= 0 && time.minutes >= 0 ? time.hours * 60 + time.minutes : -1;
    if (minutes < 0 || minutes > 1440) {
      showError("Enter up to 24 hours for today’s forecast.");
      return;
    }
    saveSchedule({ todayMinutes: minutes }, event.currentTarget);
  });
  document.querySelector(".clear-today").addEventListener("click", (event) => {
    tonightTouched = false;
    saveSchedule({ clearToday: true }, event.currentTarget);
  });
  document.querySelector(".open-week").addEventListener("click", () => {
    plan.classList.add("open");
    plan.inert = false;
    planTabs[1].click();
    planTabs[1].focus();
    plan.scrollIntoView({ block: "nearest" });
  });

  form.addEventListener("input", () => {
    tonightTouched = true;
    paintPresets();
    summary.textContent = items.length ? summaryText(items) : "";
    invalidatePlan();
    if (plan.classList.contains("open") && readFree(form) > 0) {
      planTimer = setTimeout(() => fillPlan(false), 300);
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    tonightTouched = true;
    if (planView === "week") planTabs[0].click();
    const button = form.querySelector("button");
    setBusy(button, true);
    await fillPlan(true);
    setBusy(button, false);
  });

  list.addEventListener("click", async (event) => {
    const watch = event.target.closest("[data-watch]");
    if (watch) {
      if (busy) return;
      busy = true;
      setBusy(watch, true);
      try {
        await api("/api/episodes/" + watch.dataset.watch, { method: "POST", body: { watched: true } });
        await reload();
        if (plan.classList.contains("open")) fillPlan(false);
      } catch (err) {
        setBusy(watch, false);
        if (!gone(err)) showError(err.message);
      } finally {
        busy = false;
      }
      return;
    }
    const button = event.target.closest("[data-dir]");
    if (!button || button.disabled || busy) return;
    const row = button.closest(".q-item");
    const dir = button.dataset.dir;
    if (dir === "remove") {
      remove(row.dataset.id, row);
      return;
    }
    const index = items.findIndex((entry) => String(entry.id) === row.dataset.id);
    if (dir === "season") {
      const item = items[index];
      if (!item) return;
      busy = true;
      try {
        const card = await api("/api/titles/" + item.titleId);
        const seasonsOf = card.seasons || [];
        const season = seasonsOf.find((entry) => entry.id === item.seasonId) || (seasonsOf.length === 1 ? seasonsOf[0] : null);
        const ids = season ? (season.episodes || []).filter((episode) => !episode.watched).map((episode) => episode.id) : [];
        if (ids.length) await api("/api/episodes/watched", { method: "POST", body: { ids, watched: true } });
        await reload();
        if (plan.classList.contains("open")) fillPlan(false);
      } catch (err) {
        if (!gone(err)) showError(err.message);
      } finally {
        busy = false;
      }
      return;
    }
    const up = dir === "up" || dir === "top";
    const steps = dir === "top" ? index : dir === "bottom" ? items.length - 1 - index : 1;
    if (index < 0 || steps <= 0) return;
    busy = true;
    const first = new Map();
    [...list.children].forEach((node) => first.set(node.dataset.id, node.getBoundingClientRect()));
    try {
      await shift(row.dataset.id, up ? "up" : "down", steps);
      render();
      flip(first);
      if (plan.classList.contains("open")) fillPlan(false);
    } catch (err) {
      if (!gone(err)) showError(err.message);
    } finally {
      busy = false;
    }
  });

  list.addEventListener("pointerdown", (event) => {
    if (busy) return;
    const grip = event.target.closest(".grip");
    if (!grip) return;
    event.preventDefault();
    const row = grip.closest(".q-item");
    const origin = [...list.children].map((node) => {
      const box = node.getBoundingClientRect();
      return { id: node.dataset.id, top: box.top, height: box.height, mid: box.top + box.height / 2 };
    });
    drag = {
      id: row.dataset.id,
      y: event.clientY,
      active: false,
      pointer: event.pointerId,
      origin,
      target: origin.findIndex((item) => item.id === row.dataset.id),
    };
  });

  document.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const dy = event.clientY - drag.y;
    if (!drag.active && Math.abs(dy) < 6) return;
    drag.active = true;
    const home = drag.origin.find((item) => item.id === drag.id);
    const from = drag.origin.findIndex((item) => item.id === drag.id);
    const pointerMid = home.mid + dy;
    let target = 0;
    drag.origin.forEach((item) => {
      if (item.id !== drag.id && item.mid < pointerMid) target += 1;
    });
    drag.target = target;
    const stride = home.height + 8;
    [...list.children].forEach((node) => {
      const index = drag.origin.findIndex((item) => item.id === node.dataset.id);
      if (node.dataset.id === drag.id) {
        node.style.transform = "translateY(" + dy + "px)";
        node.style.zIndex = "2";
        node.classList.add("lifting");
        return;
      }
      let shiftY = 0;
      if (target > from && index > from && index <= target) shiftY = -stride;
      if (target < from && index < from && index >= target) shiftY = stride;
      node.style.transform = shiftY ? "translateY(" + shiftY + "px)" : "";
    });
  });

  function dropLift() {
    [...list.children].forEach((node) => {
      node.style.transform = "";
      node.style.zIndex = "";
      node.classList.remove("lifting");
    });
  }

  async function endDrag(event) {
    if (!drag || (event && event.pointerId !== drag.pointer)) return;
    const snapshot = drag;
    drag = null;
    if (!snapshot.active) {
      dropLift();
      return;
    }
    const from = snapshot.origin.findIndex((item) => item.id === snapshot.id);
    const steps = snapshot.target - from;
    if (!steps) {
      dropLift();
      return;
    }
    busy = true;
    const first = new Map();
    [...list.children].forEach((node) => first.set(node.dataset.id, node.getBoundingClientRect()));
    try {
      await shift(snapshot.id, steps > 0 ? "down" : "up", Math.abs(steps));
      render();
      flip(first);
      if (plan.classList.contains("open")) fillPlan(false);
    } catch (err) {
      dropLift();
      if (!gone(err)) showError(err.message);
      try { await reload(); } catch { /* shown above */ }
    } finally {
      busy = false;
    }
  }

  document.addEventListener("pointerup", endDrag);
  document.addEventListener("pointercancel", endDrag);

  document.querySelector(".empty-gate").addEventListener("click", async (event) => {
    const add = event.target.closest("[data-add]");
    if (add) {
      if (busy) return;
      busy = true;
      try {
        await api("/api/queue", { method: "POST", body: { titleId: Number(add.dataset.add) } });
        await reload();
      } catch (err) {
        if (!gone(err)) {
          showError(err.message);
          shelfError.hidden = false;
          shelfError.textContent = err.message;
        }
      } finally {
        busy = false;
      }
      return;
    }
    const card = event.target.closest("[data-shelf]");
    if (!card) return;
    openShelf = openShelf === card.dataset.shelf ? "" : card.dataset.shelf;
    paintShelfDetail();
  });

  document.querySelector("#undo").addEventListener("click", async () => {
    if (!undone || busy) return;
    const snapshot = undone;
    hideUndo();
    busy = true;
    try {
      const created = await api("/api/queue", { method: "POST", body: snapshot.seasonId ? { seasonId: snapshot.seasonId } : { titleId: snapshot.titleId } });
      const steps = Math.max(0, created.position - 1 - snapshot.index);
      if (steps > 0) await shift(created.id, "up", steps);
      else await reload();
      render();
      if (plan.classList.contains("open")) fillPlan(false);
    } catch (err) {
      if (!gone(err)) showError(err.message);
      try { await reload(); } catch { /* shown above */ }
    } finally {
      busy = false;
    }
  });

  reload().catch((err) => {
    if (gone(err)) return;
    showError(err.message);
    shelfError.hidden = false;
    shelfError.textContent = err.message;
  });
}

async function mapLimit(list, limit, fn) {
  const out = new Array(list.length);
  let next = 0;
  async function worker() {
    while (next < list.length) {
      const index = next;
      next += 1;
      out[index] = await fn(list[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));
  return out;
}

async function fetchFeatured() {
  let failed = null;
  const cards = await mapLimit(featuredQueries, 2, async (query) => {
    if (failed) return null;
    try {
      const data = await api("/api/titles?q=" + encodeURIComponent(query));
      const titles = data.titles || [];
      const exact = titles.find((card) => card.name.toLowerCase() === query.toLowerCase());
      const picked = exact || titles[0];
      return picked ? mapCard(picked) : null;
    } catch (err) {
      if (err.code === "CATALOG_UNAVAILABLE") failed = err;
      return null;
    }
  });
  if (failed) throw failed;
  return cards.filter(Boolean);
}

async function boot() {
  const page = document.body.dataset.page;
  if (page === "login" || page === "register") {
    try {
      await api("/api/me");
      location.replace("queue.html");
      return;
    } catch (err) {
      if (err.status !== 401) showError(err.message);
    }
    bindAuth(page);
    return;
  }
  if (page === "forgot") {
    bindForgot();
    return;
  }
  if (page === "reset") {
    bindReset();
    return;
  }
  let user;
  try {
    user = await api("/api/me");
  } catch (err) {
    if (err.status === 401) {
      location.replace("login.html");
      return;
    }
    showError(err.message);
    return;
  }
  paintChrome(user);
  if (page === "search") bindSearch();
  if (page === "profile") bindProfile(user);
  if (page === "settings") {
    bindSettings(user);
    bindAccountMail(user);
  }
  if (page === "queue") {
    bindQueue();
  }
  if (page === "title") bindTitle();
}

function bindTitle() {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const head = document.querySelector(".title-head");
  const seasons = document.querySelector(".seasons");
  if (!id) {
    showError("Could not read the request.");
    return;
  }

  let timer = 0;
  let tries = 0;
  let lastCard = null;
  let lastQueued = new Set();
  let current = Number(params.get("season")) || 0;

  async function load() {
    clearTimeout(timer);
    const [card, queue] = await Promise.all([api("/api/titles/" + id), api("/api/queue")]);
    const queuedSeasons = new Set((queue.items || []).map((item) => item.seasonId));
    head.replaceChildren();
    const poster = document.createElement("div");
    poster.append(posterNode(mapCard(card), "poster-lg"));
    const copy = document.createElement("div");
    const title = document.createElement("h1");
    title.textContent = card.name;
    const facts = document.createElement("p");
    facts.className = "facts";
    facts.textContent = (card.year || "") + " · " + runtimeLine(mapCard(card));
    copy.append(title, facts);
    if (card.summary) {
      const about = document.createElement("p");
      about.className = "summary-text";
      about.textContent = card.summary;
      copy.append(about);
    }
    if (card.assembling) {
      const note = document.createElement("p");
      note.className = "assembling";
      note.textContent = "Still assembling. Episodes will show up on their own.";
      copy.append(note);
      if (tries < 20) {
        tries += 1;
        timer = setTimeout(() => {
          load().catch((err) => {
            if (!gone(err)) showError(err.message);
          });
        }, 1500);
      }
    } else {
      tries = 0;
    }
    head.append(poster, copy);

    lastCard = card;
    lastQueued = queuedSeasons;
    paintSeasons();
  }

  function paintSeasons() {
    const card = lastCard;
    const queuedSeasons = lastQueued;
    seasons.replaceChildren();
    const seasonList = card.seasons || [];
    const counts = (season) => {
      const list = season.episodes || [];
      return [list.filter((episode) => episode.watched).length, list.length];
    };
    if (!seasonList.some((season) => season.number === current)) {
      const open = seasonList.find((season) => {
        const [seen, total] = counts(season);
        return total > 0 && seen < total;
      });
      current = (open || seasonList[0] || {}).number || 0;
    }
    if (seasonList.length > 1 && !card.assembling) {
      const row = document.createElement("div");
      row.className = "whole-row season-bar";
      const picker = dropdown({
        kind: "select",
        className: "season-picker",
        value: current,
        items: seasonList.map((season) => {
          const [seen, total] = counts(season);
          return {
            value: season.number,
            label: "Season " + season.number,
            hint: total === 0 ? "" : seen === total ? "watched" : seen + " of " + total,
          };
        }),
        onSelect: (number) => {
          current = number;
          const next = new URLSearchParams(location.search);
          next.set("season", String(number));
          history.replaceState(null, "", location.pathname + "?" + next.toString());
          paintSeasons();
        },
      });
      row.append(picker.el);
      const missing = seasonList.some((season) => !queuedSeasons.has(season.id));
      if (!missing) {
        const mark = document.createElement("span");
        mark.className = "queued";
        mark.textContent = "The whole series is in the queue";
        row.append(mark);
      } else {
        const button = document.createElement("button");
        button.className = "primary";
        button.type = "button";
        button.textContent = "Add the whole series";
        button.addEventListener("click", async () => {
          clearError();
          try {
            await api("/api/queue", { method: "POST", body: { titleId: Number(id), whole: true } });
            await load();
          } catch (err) {
            if (gone(err)) return;
            showError(err.message);
          }
        });
        row.append(button);
      }
      seasons.append(row);
    }
    const shown = seasonList.length > 1 ? seasonList.filter((season) => season.number === current) : seasonList;
    shown.forEach((season) => {
      const block = document.createElement("section");
      block.className = "season";
      block.id = "season-" + season.number;
      const bar = document.createElement("div");
      bar.className = "season-head";
      const heading = document.createElement("h2");
      const watched = (season.episodes || []).filter((episode) => episode.watched).length;
      const total = (season.episodes || []).length;
      heading.textContent = "Season " + season.number + " · " + watched + " of " + total;
      const label = document.createElement("div");
      label.className = "season-label";
      if (season.poster) {
        const img = document.createElement("img");
        img.className = "season-poster";
        img.alt = "";
        img.src = season.poster;
        label.append(img);
      }
      label.append(heading);
      let action;
      if (queuedSeasons.has(season.id)) {
        action = document.createElement("span");
        action.className = "queued";
        action.textContent = "In the queue";
      } else {
        action = document.createElement("button");
        action.className = "primary";
        action.type = "button";
        action.textContent = "Add season";
        action.addEventListener("click", async () => {
          clearError();
          try {
            await api("/api/queue", { method: "POST", body: { seasonId: season.id } });
            lastQueued.add(season.id);
            action.replaceWith(Object.assign(document.createElement("span"), { className: "queued", textContent: "In the queue" }));
          } catch (err) {
            if (gone(err)) return;
            showError(err.message);
          }
        });
      }
      const episodes = season.episodes || [];
      const tools = document.createElement("div");
      tools.className = "season-tools";
      if (total > 0) {
        const all = watched === total;
        const sweep = document.createElement("button");
        sweep.className = "text-btn";
        sweep.type = "button";
        sweep.textContent = all ? "Clear season" : "Season watched";
        sweep.addEventListener("click", () => markMany(sweep, episodes.map((episode) => episode.id), !all));
        tools.append(sweep);
      }
      tools.append(action);
      bar.append(label, tools);
      block.append(bar);
      episodes.forEach((episode, index) => {
        const row = document.createElement("div");
        row.className = "episode" + (episode.watched ? " is-watched" : "");
        const check = document.createElement("button");
        check.type = "button";
        check.className = "ep-check";
        check.setAttribute("role", "checkbox");
        check.setAttribute("aria-checked", String(Boolean(episode.watched)));
        check.setAttribute("aria-label", (episode.watched ? "Unmark " : "Mark ") + "episode " + episode.number + " as watched");
        check.title = episode.watched ? "Watched · click to unmark" : "Mark as watched";
        check.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
        const num = document.createElement("span");
        num.className = "ep-num";
        num.textContent = String(episode.number);
        const name = document.createElement("span");
        name.className = "ep-name";
        name.textContent = episode.name || "Episode " + episode.number;
        const minutes = document.createElement("span");
        minutes.className = "ep-min";
        minutes.textContent = episode.runtime ? episode.runtime + " min" : "";
        const toggle = async () => {
          if (row.classList.contains("is-saving")) return;
          clearError();
          const next = !episode.watched;
          row.classList.add("is-saving");
          row.classList.toggle("is-watched", next);
          check.setAttribute("aria-checked", String(next));
          try {
            await api("/api/episodes/" + episode.id, { method: "POST", body: { watched: next } });
            await load();
          } catch (err) {
            row.classList.remove("is-saving");
            row.classList.toggle("is-watched", !next);
            check.setAttribute("aria-checked", String(!next));
            if (!gone(err)) showError(err.message);
          }
        };
        check.addEventListener("click", (event) => {
          event.stopPropagation();
          toggle();
        });
        row.addEventListener("click", (event) => {
          if (event.target.closest(".up-to")) return;
          toggle();
        });
        row.append(check, num, name);
        const before = episodes.slice(0, index + 1);
        if (index > 0 && before.some((item) => !item.watched)) {
          const upTo = document.createElement("button");
          upTo.className = "text-btn up-to";
          upTo.type = "button";
          upTo.textContent = "Watched up to here";
          upTo.addEventListener("click", () => markMany(upTo, before.map((item) => item.id), true));
          row.append(upTo);
        }
        row.append(minutes);
        block.append(row);
      });
      seasons.append(block);
    });
  }

  async function markMany(button, ids, watched) {
    clearError();
    const label = button.textContent;
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      await api("/api/episodes/watched", { method: "POST", body: { ids, watched } });
      await load();
    } catch (err) {
      button.disabled = false;
      button.textContent = label;
      if (!gone(err)) showError(err.message);
    }
  }

  load().then(() => {
    const target = params.get("season") && document.getElementById("season-" + params.get("season"));
    if (target) target.scrollIntoView({ block: "start" });
  }).catch((err) => {
    if (!gone(err)) showError(err.message);
  });
}

boot();
