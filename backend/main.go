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

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	server := &http.Server{
		Addr:    ":" + port,
		Handler: newRouter(projects),
		// Without timeouts, slow clients could hold connections open forever.
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Printf("API listening on http://localhost:%s", port)
	log.Fatal(server.ListenAndServe())
}
