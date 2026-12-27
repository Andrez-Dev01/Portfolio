package main

import (
	"encoding/json"
	"log"
	"net/http"
)

// newRouter connects each URL to its handler. Tests use it without starting a server.
func newRouter(projects []Project) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", handleHealth)
	mux.HandleFunc("GET /api/projects", handleListProjects(projects))
	mux.HandleFunc("GET /api/projects/{slug}", handleGetProject(projects))
	return mux
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func handleListProjects(projects []Project) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, projects)
	}
}

func handleGetProject(projects []Project) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		slug := r.PathValue("slug")
		for _, project := range projects {
			if project.Slug == slug {
				writeJSON(w, http.StatusOK, project)
				return
			}
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "project not found"})
	}
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	// The status is already sent, so a failure here can only be logged.
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Printf("write response: %v", err)
	}
}
