package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
)

// Project is one portfolio entry. The frontend's Project type in
// frontend/src/lib/projects.ts must match it.
type Project struct {
	Slug         string   `json:"slug"`
	Kind         string   `json:"kind"` // the home page section it belongs to
	Name         string   `json:"name"`
	Status       string   `json:"status"`
	StatusNote   string   `json:"statusNote"` // what exists today, in one sentence
	Summary      string   `json:"summary"`
	Roles        []string `json:"roles"`
	Technologies []string `json:"technologies"`
	RepoURL      string   `json:"repoUrl"`
	DemoURL      string   `json:"demoUrl,omitempty"`
	ClipURL      string   `json:"clipUrl,omitempty"` // short looping video shown on hover
	Pipeline     []Step   `json:"pipeline"`

	Problem     []string   `json:"problem"` // paragraphs
	Audience    string     `json:"audience"`
	Constraints []string   `json:"constraints"`
	Decisions   []Decision `json:"decisions"`
	Testing     string     `json:"testing"`
	Next        []string   `json:"next"`
}

// Step is one stage of how a project works, in order.
type Step struct {
	Name   string `json:"name"`
	Detail string `json:"detail"`
	Built  bool   `json:"built"` // true only if this stage works today
}

type Decision struct {
	Choice string `json:"choice"`
	Reason string `json:"reason"`
}

var (
	validKinds    = []string{"project", "research"}
	validStatuses = []string{"Shipped", "Building", "In progress"}
	validRoles    = []string{"ai", "backend", "full-stack", "systems", "fde"}
)

// parseProjects reads and checks the project data, so a mistake stops the
// server at startup instead of reaching the website.
func parseProjects(data []byte) ([]Project, error) {
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.DisallowUnknownFields() // catches misspelled field names

	var projects []Project
	if err := decoder.Decode(&projects); err != nil {
		return nil, err
	}
	if len(projects) == 0 {
		return nil, errors.New("no projects found")
	}

	seen := make(map[string]bool)
	for i, project := range projects {
		if err := project.validate(); err != nil {
			return nil, fmt.Errorf("project %d (%q): %w", i+1, project.Slug, err)
		}
		if seen[project.Slug] {
			return nil, fmt.Errorf("slug %q is used twice", project.Slug)
		}
		seen[project.Slug] = true
	}
	return projects, nil
}

func (p Project) validate() error {
	required := []struct{ field, value string }{
		{"slug", p.Slug},
		{"name", p.Name},
		{"statusNote", p.StatusNote},
		{"summary", p.Summary},
		{"repoUrl", p.RepoURL},
		{"audience", p.Audience},
		{"testing", p.Testing},
	}
	for _, r := range required {
		if r.value == "" {
			return fmt.Errorf("%s is empty", r.field)
		}
	}

	lists := []struct {
		field  string
		length int
	}{
		{"roles", len(p.Roles)},
		{"technologies", len(p.Technologies)},
		{"pipeline", len(p.Pipeline)},
		{"problem", len(p.Problem)},
		{"constraints", len(p.Constraints)},
		{"decisions", len(p.Decisions)},
		{"next", len(p.Next)},
	}
	for _, l := range lists {
		if l.length == 0 {
			return fmt.Errorf("%s has no entries", l.field)
		}
	}

	if !slices.Contains(validKinds, p.Kind) {
		return fmt.Errorf("kind %q is not one of %v", p.Kind, validKinds)
	}
	if !slices.Contains(validStatuses, p.Status) {
		return fmt.Errorf("status %q is not one of %v", p.Status, validStatuses)
	}
	for _, role := range p.Roles {
		if !slices.Contains(validRoles, role) {
			return fmt.Errorf("role %q is not one of %v", role, validRoles)
		}
	}

	// Keep the labels honest: once a stage works, the status is Building.
	for _, step := range p.Pipeline {
		if p.Status == "In progress" && step.Built {
			return fmt.Errorf("status is In progress but step %q is marked built", step.Name)
		}
	}
	return nil
}
