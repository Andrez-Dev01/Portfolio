package main

import (
	"net/http"
	"slices"
	"strings"
)

// parseOrigins splits a comma-separated list. Browsers send an origin without
// spaces or a final slash, so both are removed here.
func parseOrigins(list string) []string {
	var origins []string
	for origin := range strings.SplitSeq(list, ",") {
		origins = append(origins, strings.TrimSuffix(strings.TrimSpace(origin), "/"))
	}
	return origins
}

// allowOrigins lets pages from the listed sites call this API. Browsers block
// a page from reading another address's replies unless the reply allows it.
func allowOrigins(origins []string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Add("Vary", "Origin") // caches must keep one copy per site
		if origin := r.Header.Get("Origin"); slices.Contains(origins, origin) {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		}
		// Before sending JSON, the browser asks for permission with OPTIONS.
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
