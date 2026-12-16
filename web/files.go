package web

import "embed"

//go:embed login.html register.html forgot.html reset.html search.html queue.html title.html profile.html settings.html favicon.svg css js
var Files embed.FS
