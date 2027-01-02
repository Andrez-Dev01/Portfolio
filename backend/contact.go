package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"mime"
	"net/http"
	"net/mail"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

const (
	maxContactBytes = 32 << 10 // 32 KB, enough for the longest allowed message
	maxNameLength   = 100
	maxEmailLength  = 254
	maxMessage      = 5000
)

// ContactMessage is what the form sends.
type ContactMessage struct {
	Name    string `json:"name"`
	Email   string `json:"email"`
	Message string `json:"message"`
	// Website is a hidden field. People never see it, but many bots fill it in.
	Website string `json:"website"`
}

// validate returns one error message per bad field, or an empty map.
func (m ContactMessage) validate() map[string]string {
	problems := make(map[string]string)

	switch {
	case m.Name == "":
		problems["name"] = "Enter your name."
	case utf8.RuneCountInString(m.Name) > maxNameLength:
		problems["name"] = fmt.Sprintf("Use %d characters or fewer.", maxNameLength)
	case strings.ContainsFunc(m.Name, unicode.IsControl):
		// The name goes into the email subject, which must stay on one line.
		problems["name"] = "Enter your name on one line."
	}

	address, err := mail.ParseAddress(m.Email)
	switch {
	case m.Email == "":
		problems["email"] = "Enter your email address."
	// ParseAddress also accepts "Ana <ana@example.com>" and "ana@gmail", so
	// compare the result and look for a dot after the @.
	case err != nil || address.Address != m.Email || !hasDottedDomain(m.Email) || len(m.Email) > maxEmailLength:
		problems["email"] = "Enter an email address like name@example.com."
	}

	switch {
	case m.Message == "":
		problems["message"] = "Enter a message."
	case utf8.RuneCountInString(m.Message) > maxMessage:
		problems["message"] = fmt.Sprintf("Use %d characters or fewer.", maxMessage)
	}
	return problems
}

func hasDottedDomain(email string) bool {
	domain := email[strings.LastIndex(email, "@")+1:]
	return strings.Contains(strings.Trim(domain, "."), ".")
}

// sendFunc delivers a message. Tests pass a fake one, so they never send email.
type sendFunc func(ctx context.Context, message ContactMessage) error

func handleContact(send sendFunc, limiter *rateLimiter, trustProxy bool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Browsers ask permission before another site can send JSON, but not
		// before plain text. Accepting only JSON makes allowOrigins count.
		if mediaType, _, _ := mime.ParseMediaType(r.Header.Get("Content-Type")); mediaType != "application/json" {
			writeError(w, http.StatusUnsupportedMediaType, "Send the form as JSON.")
			return
		}

		r.Body = http.MaxBytesReader(w, r.Body, maxContactBytes)
		var message ContactMessage
		if err := json.NewDecoder(r.Body).Decode(&message); err != nil {
			var tooLarge *http.MaxBytesError
			if errors.As(err, &tooLarge) {
				writeError(w, http.StatusRequestEntityTooLarge, "The message is too long.")
				return
			}
			writeError(w, http.StatusBadRequest, "The form data could not be read.")
			return
		}

		if message.Website != "" {
			writeError(w, http.StatusBadRequest, "The message was blocked as spam.")
			return
		}

		message.Name = strings.TrimSpace(message.Name)
		message.Email = strings.TrimSpace(message.Email)
		message.Message = strings.TrimSpace(message.Message)
		if problems := message.validate(); len(problems) > 0 {
			writeJSON(w, http.StatusUnprocessableEntity, map[string]any{
				"error":  "Some fields need attention.",
				"fields": problems,
			})
			return
		}

		visitor := clientIP(r, trustProxy)
		if !limiter.allow(visitor) {
			writeError(w, http.StatusTooManyRequests, "The message limit was reached. Try again in an hour.")
			return
		}

		if err := send(r.Context(), message); err != nil {
			limiter.release(visitor) // a failed delivery should not use up the limit
			// The log gets the cause, but never the visitor's message.
			log.Printf("contact: %v", err)
			writeError(w, http.StatusBadGateway, "The message could not be delivered.")
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"status": "sent"})
	}
}

// resendURL is Resend's endpoint for sending one email.
const resendURL = "https://api.resend.com/emails"

// newResendSender returns a sendFunc that emails messages through Resend.
func newResendSender(url, apiKey, from, to string) sendFunc {
	// Shorter than the server's WriteTimeout, so a slow service still gets a reply.
	client := &http.Client{Timeout: 7 * time.Second}

	return func(ctx context.Context, message ContactMessage) error {
		if apiKey == "" || to == "" {
			return errors.New("RESEND_API_KEY or CONTACT_TO is not set")
		}

		body, err := json.Marshal(map[string]any{
			"from":     from,
			"to":       []string{to},
			"reply_to": message.Email, // so "Reply" answers the visitor
			"subject":  "Portfolio message from " + message.Name,
			"text":     fmt.Sprintf("From: %s <%s>\n\n%s", message.Name, message.Email, message.Message),
		})
		if err != nil {
			return err
		}

		request, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
		if err != nil {
			return err
		}
		request.Header.Set("Authorization", "Bearer "+apiKey)
		request.Header.Set("Content-Type", "application/json")

		response, err := client.Do(request)
		if err != nil {
			return err
		}
		defer response.Body.Close()
		if response.StatusCode < 200 || response.StatusCode > 299 {
			return fmt.Errorf("email service returned status %d", response.StatusCode)
		}
		return nil
	}
}
