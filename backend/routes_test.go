package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

// noContact stands in for the contact handler, which has its own tests.
func noContact(w http.ResponseWriter, r *http.Request) {}

func TestRoutes(t *testing.T) {
	projects, err := parseProjects(projectsJSON)
	if err != nil {
		t.Fatal(err)
	}
	router := newRouter(projects, noContact)

	tests := []struct {
		name       string
		method     string
		path       string
		wantStatus int
	}{
		{"health", "GET", "/api/health", http.StatusOK},
		{"list", "GET", "/api/projects", http.StatusOK},
		{"one project", "GET", "/api/projects/pyflow", http.StatusOK},
		{"unknown project", "GET", "/api/projects/nope", http.StatusNotFound},
		{"contact", "POST", "/api/contact", http.StatusOK},
		{"demo graph", "GET", "/api/demo/graph", http.StatusOK},
		{"demo impact", "GET", "/api/demo/impact?file=db/books.go", http.StatusOK},
		{"demo unknown file", "GET", "/api/demo/impact?file=../main.go", http.StatusNotFound},
		{"unknown path", "GET", "/api/nope", http.StatusNotFound},
		{"wrong method", "POST", "/api/projects", http.StatusMethodNotAllowed},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			response := httptest.NewRecorder()
			router.ServeHTTP(response, httptest.NewRequest(tt.method, tt.path, nil))
			if response.Code != tt.wantStatus {
				t.Errorf("got status %d, want %d", response.Code, tt.wantStatus)
			}
		})
	}
}

func TestGetProjectReturnsTheRightOne(t *testing.T) {
	projects, err := parseProjects(projectsJSON)
	if err != nil {
		t.Fatal(err)
	}
	response := httptest.NewRecorder()
	newRouter(projects, noContact).ServeHTTP(response, httptest.NewRequest("GET", "/api/projects/syslog", nil))

	if got := response.Header().Get("Content-Type"); got != "application/json" {
		t.Errorf("got Content-Type %q", got)
	}
	var project Project
	if err := json.NewDecoder(response.Body).Decode(&project); err != nil {
		t.Fatal(err)
	}
	if project.Name != "SysLog" {
		t.Errorf("got project %q, want SysLog", project.Name)
	}
}
