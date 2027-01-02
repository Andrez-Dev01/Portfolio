package main

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"testing"
	"time"
)

// TestMain hides the server's log lines, because tests cause errors on purpose.
func TestMain(m *testing.M) {
	log.SetOutput(io.Discard)
	os.Exit(m.Run())
}

func postContact(handler http.Handler, body string) *httptest.ResponseRecorder {
	response := httptest.NewRecorder()
	request := httptest.NewRequest("POST", "/api/contact", strings.NewReader(body))
	request.Header.Set("Content-Type", "application/json")
	handler.ServeHTTP(response, request)
	return response
}

func TestContact(t *testing.T) {
	const valid = `{"name":"Ana","email":"ana@example.com","message":"Hello"}`

	tests := []struct {
		name       string
		body       string
		sendErr    error
		wantStatus int
		wantField  string // the field that should have an error
		wantSent   bool
	}{
		{"valid", valid, nil, 200, "", true},
		{"delivery fails", valid, errors.New("down"), 502, "", true},
		{"not JSON", `name=Ana`, nil, 400, "", false},
		{"too large", `{"message":"` + strings.Repeat("a", maxContactBytes) + `"}`, nil, 413, "", false},
		{"bot fills hidden field", `{"name":"Ana","email":"ana@example.com","message":"Hi","website":"x"}`, nil, 400, "", false},
		{"blank name", `{"name":"  ","email":"ana@example.com","message":"Hi"}`, nil, 422, "name", false},
		{"two-line name", `{"name":"Ana\nBcc: x","email":"ana@example.com","message":"Hi"}`, nil, 422, "name", false},
		{"long name", `{"name":"` + strings.Repeat("a", 101) + `","email":"ana@example.com","message":"Hi"}`, nil, 422, "name", false},
		{"bad email", `{"name":"Ana","email":"ana","message":"Hi"}`, nil, 422, "email", false},
		{"email without a dot", `{"name":"Ana","email":"ana@gmail","message":"Hi"}`, nil, 422, "email", false},
		{"email with name", `{"name":"Ana","email":"Ana <ana@example.com>","message":"Hi"}`, nil, 422, "email", false},
		{"no message", `{"name":"Ana","email":"ana@example.com"}`, nil, 422, "message", false},
		{"long message", `{"name":"Ana","email":"ana@example.com","message":"` + strings.Repeat("a", 5001) + `"}`, nil, 422, "message", false},
		{"longest message, accented", `{"name":"Ana","email":"ana@example.com","message":"` + strings.Repeat("é", 5000) + `"}`, nil, 200, "", true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			sent := false
			send := func(context.Context, ContactMessage) error {
				sent = true
				return tt.sendErr
			}
			response := postContact(handleContact(send, newRateLimiter(5, 30, time.Hour), false), tt.body)

			if response.Code != tt.wantStatus {
				t.Errorf("got status %d, want %d", response.Code, tt.wantStatus)
			}
			if sent != tt.wantSent {
				t.Errorf("sent = %v, want %v", sent, tt.wantSent)
			}
			if tt.wantField != "" {
				var reply struct{ Fields map[string]string }
				if err := json.NewDecoder(response.Body).Decode(&reply); err != nil {
					t.Fatal(err)
				}
				if reply.Fields[tt.wantField] == "" {
					t.Errorf("no error for field %q in %v", tt.wantField, reply.Fields)
				}
			}
		})
	}
}

func TestContactRateLimit(t *testing.T) {
	send := func(context.Context, ContactMessage) error { return nil }
	handler := handleContact(send, newRateLimiter(1, 30, time.Hour), false)
	body := `{"name":"Ana","email":"ana@example.com","message":"Hi"}`

	if got := postContact(handler, body).Code; got != 200 {
		t.Fatalf("first message: got status %d", got)
	}
	if got := postContact(handler, body).Code; got != 429 {
		t.Errorf("second message: got status %d, want 429", got)
	}
}

func TestContactFailedDeliveryDoesNotUseTheLimit(t *testing.T) {
	sendErr := errors.New("down")
	send := func(context.Context, ContactMessage) error { return sendErr }
	handler := handleContact(send, newRateLimiter(1, 1, time.Hour), false)
	body := `{"name":"Ana","email":"ana@example.com","message":"Hi"}`

	if got := postContact(handler, body).Code; got != 502 {
		t.Fatalf("while down: got status %d, want 502", got)
	}
	sendErr = nil
	if got := postContact(handler, body).Code; got != 200 {
		t.Errorf("after recovery: got status %d, want 200", got)
	}
}

func TestContactRejectsPlainText(t *testing.T) {
	send := func(context.Context, ContactMessage) error {
		t.Error("the message was sent")
		return nil
	}
	request := httptest.NewRequest("POST", "/api/contact",
		strings.NewReader(`{"name":"Ana","email":"ana@example.com","message":"Hi"}`))
	request.Header.Set("Content-Type", "text/plain")
	response := httptest.NewRecorder()
	handleContact(send, newRateLimiter(5, 30, time.Hour), false)(response, request)
	if response.Code != 415 {
		t.Errorf("got status %d, want 415", response.Code)
	}
}

func TestGroupIPv6(t *testing.T) {
	for ip, want := range map[string]string{
		"2.2.2.2":         "2.2.2.2",
		"2001:db8:1:2::9": "2001:db8:1:2::/64",
		"not an address":  "not an address",
	} {
		if got := groupIPv6(ip); got != want {
			t.Errorf("groupIPv6(%q) = %q, want %q", ip, got, want)
		}
	}
}

func TestParseOrigins(t *testing.T) {
	got := parseOrigins("https://a.example, https://b.example/")
	if want := []string{"https://a.example", "https://b.example"}; !slices.Equal(got, want) {
		t.Errorf("got %v, want %v", got, want)
	}
}

func TestRateLimiter(t *testing.T) {
	limiter := newRateLimiter(1, 2, time.Hour)
	steps := []struct {
		visitor string
		want    bool
	}{
		{"a", true},
		{"a", false}, // over the limit for one visitor
		{"b", true},
		{"c", false}, // over the limit for everyone
	}
	for i, step := range steps {
		if got := limiter.allow(step.visitor); got != step.want {
			t.Errorf("step %d, visitor %s: got %v, want %v", i+1, step.visitor, got, step.want)
		}
	}

	limiter.resetAt = time.Now().Add(-time.Second) // the window has ended
	if !limiter.allow("a") {
		t.Error("a new window should allow messages again")
	}
}

func TestClientIP(t *testing.T) {
	request := httptest.NewRequest("POST", "/", nil)
	request.RemoteAddr = "10.0.0.1:5000"
	request.Header.Set("X-Forwarded-For", "1.1.1.1, 2.2.2.2")

	if got := clientIP(request, false); got != "10.0.0.1" {
		t.Errorf("without a proxy: got %s", got)
	}
	// The visitor can write the first address, but the proxy adds the last.
	if got := clientIP(request, true); got != "2.2.2.2" {
		t.Errorf("behind a proxy: got %s", got)
	}
}

func TestResendSender(t *testing.T) {
	message := ContactMessage{Name: "Ana", Email: "ana@example.com", Message: "Hello"}
	tests := []struct {
		name    string
		key     string
		status  int
		wantErr bool
	}{
		{"accepted", "key", 200, false},
		{"refused", "key", 401, true},
		{"no key", "", 200, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			service := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if got := r.Header.Get("Authorization"); got != "Bearer key" {
					t.Errorf("got Authorization %q", got)
				}
				var email struct {
					ReplyTo string `json:"reply_to"`
					Text    string
				}
				if err := json.NewDecoder(r.Body).Decode(&email); err != nil {
					t.Error(err)
				}
				if email.ReplyTo != message.Email || !strings.Contains(email.Text, message.Message) {
					t.Errorf("unexpected email: %+v", email)
				}
				w.WriteHeader(tt.status)
			}))
			defer service.Close()

			err := newResendSender(service.URL, tt.key, "from@example.com", "to@example.com")(t.Context(), message)
			if (err != nil) != tt.wantErr {
				t.Errorf("got error %v, want error: %v", err, tt.wantErr)
			}
		})
	}
}

func TestAllowOrigins(t *testing.T) {
	inner := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {})
	handler := allowOrigins([]string{"https://site.example"}, inner)

	tests := []struct{ name, method, origin, wantAllowed string }{
		{"own site", "GET", "https://site.example", "https://site.example"},
		{"permission check", "OPTIONS", "https://site.example", "https://site.example"},
		{"other site", "GET", "https://other.example", ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			request := httptest.NewRequest(tt.method, "/api/contact", nil)
			request.Header.Set("Origin", tt.origin)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if got := response.Header().Get("Access-Control-Allow-Origin"); got != tt.wantAllowed {
				t.Errorf("got allowed origin %q, want %q", got, tt.wantAllowed)
			}
		})
	}
}
