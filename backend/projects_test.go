package main

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestRealProjectsAreValid(t *testing.T) {
	projects, err := parseProjects(projectsJSON)
	if err != nil {
		t.Fatal(err)
	}

	want := []string{"taskflow", "pyflow", "syslog", "assembly-research-lab"}
	if len(projects) != len(want) {
		t.Fatalf("got %d projects, want %d", len(projects), len(want))
	}
	for i, slug := range want {
		if projects[i].Slug != slug {
			t.Errorf("project %d is %q, want %q", i+1, projects[i].Slug, slug)
		}
	}
}

func TestParseProjectsRejectsMistakes(t *testing.T) {
	tests := []struct {
		name    string
		change  func(p *Project)
		wantErr string
	}{
		{"empty name", func(p *Project) { p.Name = "" }, "name is empty"},
		{"unknown kind", func(p *Project) { p.Kind = "hobby" }, `kind "hobby"`},
		{"unknown status", func(p *Project) { p.Status = "Done" }, `status "Done"`},
		{"unknown role", func(p *Project) { p.Roles = []string{"wizard"} }, `role "wizard"`},
		{"no decisions", func(p *Project) { p.Decisions = nil }, "decisions has no entries"},
		{"in progress but built", func(p *Project) { p.Pipeline[0].Built = true }, "marked built"},
		{"same slug twice", func(p *Project) { p.Slug = "pyflow" }, "used twice"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			projects, err := parseProjects(projectsJSON)
			if err != nil {
				t.Fatal(err)
			}
			tt.change(&projects[0]) // TaskFlow, which is In progress
			data, err := json.Marshal(projects)
			if err != nil {
				t.Fatal(err)
			}

			_, err = parseProjects(data)
			if err == nil || !strings.Contains(err.Error(), tt.wantErr) {
				t.Errorf("got error %v, want one containing %q", err, tt.wantErr)
			}
		})
	}
}

func TestParseProjectsRejectsBadJSON(t *testing.T) {
	for name, data := range map[string]string{
		"empty list":       `[]`,
		"misspelled field": `[{"slgu": "x"}]`,
		"broken":           `[{`,
	} {
		t.Run(name, func(t *testing.T) {
			if _, err := parseProjects([]byte(data)); err == nil {
				t.Error("got no error")
			}
		})
	}
}
