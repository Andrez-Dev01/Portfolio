// Command backend serves the portfolio's API.
package main

import (
	_ "embed"
	"log"
	"net/http"
	"os"
	"time"
)

// projectsJSON is compiled into the program, so the server is a single file to deploy.
//
//go:embed projects.json
var projectsJSON []byte

func main() {
	projects, err := parseProjects(projectsJSON)
	if err != nil {
		log.Fatalf("projects.json: %v", err)
	}

	port := envOr("PORT", "8080")
	origins := parseOrigins(envOr("ALLOWED_ORIGINS", "http://localhost:3000"))

	send := newResendSender(
		resendURL,
		os.Getenv("RESEND_API_KEY"),
		envOr("CONTACT_FROM", "Portfolio <onboarding@resend.dev>"),
		os.Getenv("CONTACT_TO"),
	)
	// Each visitor can send 1 message an hour, and everyone together 30. The
	// count is kept here, not in the page, so reloading does not reset it.
	limiter := newRateLimiter(1, 30, time.Hour)
	contact := handleContact(send, limiter, os.Getenv("TRUST_PROXY") == "true")

	server := &http.Server{
		Addr:    ":" + port,
		Handler: allowOrigins(origins, newRouter(projects, contact)),
		// Without timeouts, slow clients could hold connections open forever.
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Printf("API listening on http://localhost:%s", port)
	log.Fatal(server.ListenAndServe())
}

// envOr reads an environment variable, or returns the fallback if it is empty.
func envOr(name, fallback string) string {
	if value := os.Getenv(name); value != "" {
		return value
	}
	return fallback
}
