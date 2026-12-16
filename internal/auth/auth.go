package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/WaltzForLovers/Gloaming/internal/apperr"
	"github.com/WaltzForLovers/Gloaming/internal/mail"
	"github.com/WaltzForLovers/Gloaming/internal/storage"
	"golang.org/x/crypto/bcrypt"
)

const (
	sessionLength = 7 * 24 * time.Hour
	resetLength   = time.Hour
	bcryptCost    = bcrypt.DefaultCost
	maxPassword   = 72
)

type User struct {
	ID       int64
	Username string
}

type Service struct {
	db     *storage.DB
	now    func() time.Time
	mail   mail.Sender
	public string
}

func New(db *storage.DB) *Service {
	return &Service{db: db, now: time.Now}
}

func (s *Service) UseMail(sender mail.Sender, publicURL string) *Service {
	s.mail = sender
	s.public = strings.TrimRight(publicURL, "/")
	return s
}

func (s *Service) Register(ctx context.Context, username, password, email string) (User, error) {
	if err := validate(username, password); err != nil {
		return User{}, err
	}
	email = normalizeEmail(email)
	if email != "" && !validEmail(email) {
		return User{}, apperr.Validation("Enter an email address.")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcryptCost)
	if err != nil {
		return User{}, apperr.Internal(err)
	}
	stored, err := s.db.CreateUser(ctx, username, string(hash), email)
	if errors.Is(err, storage.ErrUsernameTaken) {
		return User{}, apperr.UserExists()
	}
	if errors.Is(err, storage.ErrEmailTaken) {
		return User{}, apperr.Validation("That address is already in use.")
	}
	if err != nil {
		return User{}, apperr.Internal(err)
	}
	s.send(ctx, email, "Gloaming account", "Account "+stored.Username+" is ready.\nIf this was not you, you do not need to do anything.\n")
	return User{ID: stored.ID, Username: stored.Username}, nil
}

func (s *Service) Email(ctx context.Context, userID int64) (string, error) {
	email, err := s.db.UserEmail(ctx, userID)
	if errors.Is(err, storage.ErrNotFound) {
		return "", apperr.Unauthorized()
	}
	if err != nil {
		return "", apperr.Internal(err)
	}
	return email, nil
}

func (s *Service) SetEmail(ctx context.Context, userID int64, username, email string) (string, error) {
	email = normalizeEmail(email)
	if email != "" && !validEmail(email) {
		return "", apperr.Validation("Enter an email address.")
	}
	current, err := s.Email(ctx, userID)
	if err != nil {
		return "", err
	}
	if current == email {
		return email, nil
	}
	if err := s.db.SetEmail(ctx, userID, email); err != nil {
		if errors.Is(err, storage.ErrEmailTaken) {
			return "", apperr.Validation("That address is already in use.")
		}
		if errors.Is(err, storage.ErrNotFound) {
			return "", apperr.Unauthorized()
		}
		return "", apperr.Internal(err)
	}
	if email != "" {
		_ = s.send(ctx, email, "Address for letters", "This address is now on account "+username+".\nThe Thursday letter will come here.\n")
	}
	return email, nil
}

func (s *Service) Forgot(ctx context.Context, email string) error {
	email = normalizeEmail(email)
	if !validEmail(email) {
		return apperr.Validation("Enter an email address.")
	}
	userID, err := s.db.UserByEmail(ctx, email)
	if errors.Is(err, storage.ErrNotFound) {
		return nil
	}
	if err != nil {
		return apperr.Internal(err)
	}
	token, err := newToken()
	if err != nil {
		return apperr.Internal(err)
	}
	sum := sha256.Sum256([]byte(token))
	if err := s.db.SaveReset(ctx, userID, hex.EncodeToString(sum[:]), s.now().Add(resetLength)); err != nil {
		return apperr.Internal(err)
	}
	link := s.public + "/reset.html?token=" + token
	if err := s.send(ctx, email, "Password reset", "To set a new password, open this link. It works for one hour.\n\n"+link+"\n"); err != nil {
		return apperr.Internal(err)
	}
	return nil
}

func (s *Service) Reset(ctx context.Context, token, password string) error {
	if err := validate("reset_ok", password); err != nil {
		return err
	}
	token = strings.TrimSpace(token)
	if token == "" {
		return apperr.Validation("This link has expired. Request a new one.")
	}
	sum := sha256.Sum256([]byte(token))
	userID, err := s.db.ConsumeReset(ctx, hex.EncodeToString(sum[:]), s.now())
	if errors.Is(err, storage.ErrNotFound) {
		return apperr.Validation("This link has expired. Request a new one.")
	}
	if err != nil {
		return apperr.Internal(err)
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcryptCost)
	if err != nil {
		return apperr.Internal(err)
	}
	if err := s.db.SetPassword(ctx, userID, string(hash)); err != nil {
		return apperr.Internal(err)
	}
	if err := s.db.DeleteUserSessions(ctx, userID); err != nil {
		return apperr.Internal(err)
	}
	return nil
}

func (s *Service) send(ctx context.Context, to, subject, body string) error {
	if s.mail == nil || to == "" {
		return nil
	}
	return s.mail.Send(ctx, to, subject, body)
}

func (s *Service) Login(ctx context.Context, name, password string) (string, User, error) {
	stored, err := s.account(ctx, name)
	if errors.Is(err, storage.ErrNotFound) {
		_ = bcrypt.CompareHashAndPassword([]byte(dummyHash), []byte(password))
		return "", User{}, apperr.InvalidCredentials()
	}
	if err != nil {
		return "", User{}, apperr.Internal(err)
	}
	if err := bcrypt.CompareHashAndPassword([]byte(stored.PasswordHash), []byte(password)); err != nil {
		return "", User{}, apperr.InvalidCredentials()
	}
	token, err := newToken()
	if err != nil {
		return "", User{}, apperr.Internal(err)
	}
	if err := s.db.CreateSession(ctx, stored, token, s.now().Add(sessionLength)); err != nil {
		if errors.Is(err, storage.ErrNotFound) {
			return "", User{}, apperr.InvalidCredentials()
		}
		return "", User{}, apperr.Internal(err)
	}
	return token, User{ID: stored.ID, Username: stored.Username}, nil
}

const maxDisplayName = 40

func (s *Service) Account(ctx context.Context, userID int64) (storage.Account, error) {
	account, err := s.db.Account(ctx, userID)
	if errors.Is(err, storage.ErrNotFound) {
		return storage.Account{}, apperr.Unauthorized()
	}
	if err != nil {
		return storage.Account{}, apperr.Internal(err)
	}
	return account, nil
}

func (s *Service) SetName(ctx context.Context, userID int64, name string) (string, error) {
	name = strings.Join(strings.Fields(name), " ")
	if utf8.RuneCountInString(name) > maxDisplayName {
		return "", apperr.Validation("Name: up to 40 characters.")
	}
	for _, r := range name {
		if unicode.IsControl(r) {
			return "", apperr.Validation("Name: letters, digits, and spaces.")
		}
	}
	if err := s.db.SetDisplayName(ctx, userID, name); err != nil {
		if errors.Is(err, storage.ErrNotFound) {
			return "", apperr.Unauthorized()
		}
		return "", apperr.Internal(err)
	}
	return name, nil
}

func (s *Service) checkPassword(ctx context.Context, userID int64, password string) (string, error) {
	hash, err := s.db.PasswordHash(ctx, userID)
	if errors.Is(err, storage.ErrNotFound) {
		return "", apperr.Unauthorized()
	}
	if err != nil {
		return "", apperr.Internal(err)
	}
	if bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) != nil {
		return "", apperr.Validation("The current password is wrong.")
	}
	return hash, nil
}

func (s *Service) ChangePassword(ctx context.Context, userID int64, keepToken, current, next string) error {
	oldHash, err := s.checkPassword(ctx, userID, current)
	if err != nil {
		return err
	}
	if err := validate("reset_ok", next); err != nil {
		return err
	}
	if current == next {
		return apperr.Validation("The new password is the same as the current one.")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(next), bcryptCost)
	if err != nil {
		return apperr.Internal(err)
	}
	if err := s.db.ChangePassword(ctx, userID, oldHash, string(hash), keepToken); err != nil {
		if errors.Is(err, storage.ErrNotFound) {
			return apperr.Validation("The current password is wrong.")
		}
		return apperr.Internal(err)
	}
	return nil
}

func (s *Service) NoteDevice(ctx context.Context, token, device string) {
	_ = s.db.SetSessionDevice(ctx, token, device)
}

func (s *Service) Sessions(ctx context.Context, userID int64) ([]storage.Session, error) {
	sessions, err := s.db.Sessions(ctx, userID, s.now())
	if err != nil {
		return nil, apperr.Internal(err)
	}
	return sessions, nil
}

func (s *Service) SignOutOthers(ctx context.Context, userID int64, keepToken string) error {
	if err := s.db.DeleteOtherSessions(ctx, userID, keepToken); err != nil {
		return apperr.Internal(err)
	}
	return nil
}

func (s *Service) DeleteAccount(ctx context.Context, userID int64, password string) error {
	if _, err := s.checkPassword(ctx, userID, password); err != nil {
		return err
	}
	if err := s.db.DeleteUser(ctx, userID); err != nil {
		return apperr.Internal(err)
	}
	return nil
}

func (s *Service) account(ctx context.Context, name string) (storage.User, error) {
	name = strings.TrimSpace(name)
	if strings.Contains(name, "@") {
		return s.db.UserByAddress(ctx, normalizeEmail(name))
	}
	return s.db.UserByUsername(ctx, name)
}

func (s *Service) Logout(ctx context.Context, token string) error {
	if token == "" {
		return nil
	}
	if err := s.db.DeleteSession(ctx, token); err != nil {
		return apperr.Internal(err)
	}
	return nil
}

func (s *Service) User(ctx context.Context, token string) (User, error) {
	if token == "" {
		return User{}, apperr.Unauthorized()
	}
	stored, err := s.db.UserByToken(ctx, token, s.now())
	if errors.Is(err, storage.ErrNotFound) {
		return User{}, apperr.Unauthorized()
	}
	if err != nil {
		return User{}, apperr.Internal(err)
	}
	return User{ID: stored.ID, Username: stored.Username}, nil
}

func validate(username, password string) error {
	n := utf8.RuneCountInString(username)
	if n < 3 || n > 32 || !onlyNameRunes(username) {
		return apperr.Validation("Login: 3 to 32 characters, letters, digits, and underscore only.")
	}
	if utf8.RuneCountInString(password) < 8 {
		return apperr.Validation("Password: at least 8 characters.")
	}
	if len(password) > maxPassword {
		return apperr.Validation("Password is too long.")
	}
	if !strings.ContainsFunc(password, unicode.IsLetter) || !strings.ContainsFunc(password, unicode.IsDigit) {
		return apperr.Validation("Password: at least one letter and one digit.")
	}
	return nil
}

func normalizeEmail(email string) string {
	return strings.ToLower(strings.TrimSpace(email))
}

func validEmail(email string) bool {
	if len(email) < 6 || len(email) > 254 || strings.ContainsAny(email, " \t") {
		return false
	}
	at := strings.LastIndex(email, "@")
	if at < 1 || at > len(email)-4 {
		return false
	}
	domain := email[at+1:]
	return strings.Contains(domain, ".") && !strings.HasPrefix(domain, ".") && !strings.HasSuffix(domain, ".")
}

func onlyNameRunes(s string) bool {
	for _, r := range s {
		if r == '_' || unicode.IsLetter(r) || unicode.IsDigit(r) {
			continue
		}
		return false
	}
	return true
}

func newToken() (string, error) {
	buf := make([]byte, 32)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return hex.EncodeToString(buf), nil
}

var dummyHash = func() string {
	hash, err := bcrypt.GenerateFromPassword([]byte("slate-dummy-password"), bcryptCost)
	if err != nil {
		panic(err)
	}
	return string(hash)
}()
