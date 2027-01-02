package main

import (
	"slices"
	"testing"
)

// describe turns results into short text, such as "b direct verified".
func describe(dependents []Dependent) []string {
	var lines []string
	for _, d := range dependents {
		distance := "indirect"
		if d.Direct {
			distance = "direct"
		}
		lines = append(lines, d.Path+" "+distance+" "+d.Certainty)
	}
	return lines
}

func TestImpact(t *testing.T) {
	link := func(from, to, certainty string) Link {
		return Link{From: from, To: to, Certainty: certainty}
	}
	tests := []struct {
		name  string
		links []Link
		want  []string
	}{
		{"nothing depends on it", []Link{link("a", "b", verified)}, nil},
		{"direct and indirect", []Link{link("b", "a", verified), link("c", "b", verified)},
			[]string{"b direct verified", "c indirect verified"}},
		{"suspicion carries on", []Link{link("b", "a", suspected), link("c", "b", verified)},
			[]string{"b direct suspected", "c indirect suspected"}},
		{"a verified route wins", []Link{link("c", "a", suspected), link("b", "a", verified), link("c", "b", verified)},
			[]string{"b direct verified", "c indirect verified"}},
		{"a loop ends", []Link{link("b", "a", verified), link("a", "b", verified)},
			[]string{"b direct verified"}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := describe(Graph{Links: tt.links}.impact("a"))
			if !slices.Equal(got, tt.want) {
				t.Errorf("got %v, want %v", got, tt.want)
			}
		})
	}
}

// A typing mistake in the sample would silently hide a link in the demo.
func TestSampleGraphIsConsistent(t *testing.T) {
	for _, file := range sampleGraph.Files {
		if !slices.Contains(sampleGraph.Layers, file.Layer) {
			t.Errorf("%s has unknown layer %q", file.Path, file.Layer)
		}
	}
	for _, link := range sampleGraph.Links {
		if !sampleGraph.hasFile(link.From) || !sampleGraph.hasFile(link.To) {
			t.Errorf("link %s to %s names an unknown file", link.From, link.To)
		}
		if link.Reason == "" {
			t.Errorf("link %s to %s has no reason", link.From, link.To)
		}
	}
}
