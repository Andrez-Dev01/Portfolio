package main

import (
	"net"
	"net/http"
	"net/netip"
	"strings"
	"sync"
	"time"
)

// rateLimiter counts messages in a fixed window, per visitor and in total.
// The total protects the email quota when many addresses send spam at once.
type rateLimiter struct {
	perVisitor int
	total      int
	window     time.Duration

	mu      sync.Mutex // requests run at the same time, so they take turns here
	counts  map[string]int
	sent    int
	resetAt time.Time
}

func newRateLimiter(perVisitor, total int, window time.Duration) *rateLimiter {
	return &rateLimiter{perVisitor: perVisitor, total: total, window: window}
}

// allow reports whether this visitor may send now, and counts the message if so.
func (l *rateLimiter) allow(visitor string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	// A new window starts with a new map, which also frees the old memory.
	if now := time.Now(); now.After(l.resetAt) {
		l.counts = make(map[string]int)
		l.sent = 0
		l.resetAt = now.Add(l.window)
	}
	if l.sent >= l.total || l.counts[visitor] >= l.perVisitor {
		return false
	}
	l.counts[visitor]++
	l.sent++
	return true
}

// release gives one message back after its delivery failed.
func (l *rateLimiter) release(visitor string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	// A new window may have started since allow, leaving nothing to give back.
	if l.counts[visitor] > 0 {
		l.counts[visitor]--
		l.sent--
	}
}

// clientIP finds the visitor's address. Behind a hosting proxy, every
// connection comes from the proxy, which puts the real address in a header.
// An empty header name means there is no proxy. Then no header can be trusted,
// because a visitor could write it.
func clientIP(r *http.Request, header string) string {
	if header != "" {
		if ip := strings.TrimSpace(r.Header.Get(header)); ip != "" {
			return groupIPv6(ip)
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return groupIPv6(host)
}

// groupIPv6 shortens an IPv6 address to its /64 network. One home usually gets
// a whole /64, so counting full addresses would let one person send as many.
func groupIPv6(ip string) string {
	address, err := netip.ParseAddr(ip)
	if err != nil || address.Unmap().Is4() {
		return ip
	}
	network, err := address.WithZone("").Prefix(64)
	if err != nil {
		return ip
	}
	return network.String()
}
