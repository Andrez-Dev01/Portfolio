package main

import "net/http"

// The TaskFlow concept demo. The codebase below is made up: a small library
// app. Nothing here reads real code.

const (
	verified  = "verified"  // the code itself proves the link
	suspected = "suspected" // a clue suggests the link, but does not prove it
)

// File is one file in the sample codebase.
type File struct {
	Path  string `json:"path"`
	Layer string `json:"layer"` // the graph shows one column per layer
	Row   int    `json:"row"`   // place in that column, chosen so lines do not cross
}

// Link says that one file depends on another.
type Link struct {
	From      string `json:"from"` // the file that depends on To
	To        string `json:"to"`
	Certainty string `json:"certainty"`
	Reason    string `json:"reason"`
}

// Graph is the sample codebase. Layers are listed from left to right.
type Graph struct {
	Layers []string `json:"layers"`
	Files  []File   `json:"files"`
	Links  []Link   `json:"links"`
}

// Dependent is a file that could break when the chosen file changes.
type Dependent struct {
	Path      string `json:"path"`
	Direct    bool   `json:"direct"`
	Certainty string `json:"certainty"`
	Via       string `json:"via"` // the next file on the way to the chosen one
	Reason    string `json:"reason"`
}

type Impact struct {
	File       string      `json:"file"`
	Dependents []Dependent `json:"dependents"`
}

var sampleGraph = Graph{
	Layers: []string{"Data", "Rules", "API", "Clients"},
	Files: []File{
		{"db/books.go", "Data", 0},
		{"db/loans.go", "Data", 2},
		{"rules/checkout.go", "Rules", 1},
		{"rules/reminders.go", "Rules", 2},
		{"api/books.go", "API", 0},
		{"api/checkout.go", "API", 1},
		{"jobs/nightly.go", "API", 2},
		{"web/catalog.js", "Clients", 0},
		{"web/checkout.js", "Clients", 1},
		{"reports/late.py", "Clients", 2},
	},
	Links: []Link{
		{"rules/checkout.go", "db/books.go", verified, "Calls FindBook"},
		{"rules/checkout.go", "db/loans.go", verified, "Calls SaveLoan"},
		{"rules/reminders.go", "db/loans.go", verified, "Calls LateLoans"},
		{"api/books.go", "db/books.go", verified, "Calls ListBooks"},
		{"api/checkout.go", "rules/checkout.go", verified, "Calls Checkout"},
		{"jobs/nightly.go", "rules/reminders.go", verified, "Calls SendReminders"},
		{"web/catalog.js", "api/books.go", suspected, "Requests a matching address, /books"},
		{"web/checkout.js", "api/checkout.go", suspected, "Requests a matching address, /checkout"},
		{"reports/late.py", "jobs/nightly.go", suspected, "Reads a file with the name this job writes"},
	},
}

// hasFile reports whether path is part of the sample codebase.
func (g Graph) hasFile(path string) bool {
	for _, file := range g.Files {
		if file.Path == path {
			return true
		}
	}
	return false
}

// impact finds every file that depends on path, directly or through others.
//
// It walks the graph twice. The first walk follows only verified links. The
// second follows all links and adds what is left, so a file is called
// suspected only when no fully verified route reaches it.
func (g Graph) impact(path string) []Dependent {
	found := []Dependent{} // not nil, so JSON shows [] when nothing depends on it
	seen := map[string]bool{path: true}

	for _, dependent := range g.walk(path, false) {
		dependent.Certainty = verified
		found = append(found, dependent)
		seen[dependent.Path] = true
	}
	for _, dependent := range g.walk(path, true) {
		if !seen[dependent.Path] {
			dependent.Certainty = suspected
			found = append(found, dependent)
		}
	}
	return found
}

// walk is a breadth-first search: it visits the nearest files first. The
// visited map stops it from looping forever when files depend on each other.
func (g Graph) walk(start string, includeSuspected bool) []Dependent {
	var found []Dependent
	visited := map[string]bool{start: true}
	queue := []string{start}

	for len(queue) > 0 {
		current := queue[0]
		queue = queue[1:]
		for _, link := range g.Links {
			if link.To != current || visited[link.From] {
				continue
			}
			if link.Certainty == suspected && !includeSuspected {
				continue
			}
			visited[link.From] = true
			queue = append(queue, link.From)
			found = append(found, Dependent{
				Path:   link.From,
				Direct: current == start,
				Via:    current,
				Reason: link.Reason,
			})
		}
	}
	return found
}

func handleDemoGraph(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, sampleGraph)
}

func handleDemoImpact(w http.ResponseWriter, r *http.Request) {
	path := r.URL.Query().Get("file")
	// Only names from the sample are accepted. This never opens a real file.
	if !sampleGraph.hasFile(path) {
		writeError(w, http.StatusNotFound, "That file is not in the sample codebase.")
		return
	}
	writeJSON(w, http.StatusOK, Impact{File: path, Dependents: sampleGraph.impact(path)})
}
