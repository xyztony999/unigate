package api

// PostgreSQL integration tests (HTTP level, frozen wire contract) for the
// official site increment (ADR-050, contract v0.5.0): the opt-in public event
// listing, the "show project introduction" switch and the public origin.
//
// Run with:
//
//	set -a; . ../.local/go-test.env; set +a
//	go test ./internal/api/ -run TestIntegrationSite -v
import (
	"net/http"
	"testing"
	"time"
)

func siteEventArgs(now time.Time, listed bool) map[string]any {
	return map[string]any{
		"title":                "Site " + now.Format(time.RFC3339Nano),
		"startsAt":             now.Add(2 * time.Hour).Format(time.RFC3339Nano),
		"endsAt":               now.Add(5 * time.Hour).Format(time.RFC3339Nano),
		"timeZone":             "Asia/Shanghai",
		"registrationStartsAt": now.Add(-1 * time.Hour).Format(time.RFC3339Nano),
		"registrationEndsAt":   now.Add(1 * time.Hour).Format(time.RFC3339Nano),
		"capacity":             100,
		"publiclyListed":       listed,
	}
}

func TestIntegrationSiteAndPublicListing(t *testing.T) {
	e := integrationEnv(t)
	e.reset(t)
	a := e.readyAdmin(t)
	anon := e.browser(t)
	anon.bootstrap()
	now := time.Now()

	// Deployment defaults: introduction shown, no public origin, nothing listed.
	def := anon.request("BrandingGet", map[string]any{}, http.StatusOK)
	if !itBool(t, def, "siteEnabled") {
		t.Fatalf("default siteEnabled = false, want true")
	}
	if _, ok := def["publicUrl"]; ok {
		t.Fatalf("default publicUrl must be omitted: %+v", def)
	}
	if got := itNum(t, anon.request("PublicEventList", map[string]any{}, http.StatusOK), "total"); got != 0 {
		t.Fatalf("fresh deployment lists %d events, want 0", got)
	}

	// An event created without opt-in stays private even once published.
	created := a.write("EventCreate", siteEventArgs(now, false), http.StatusOK)
	ev := itStr(t, created, "eventId")
	if itBool(t, created, "publiclyListed") {
		t.Fatalf("new event must default to unlisted")
	}
	published := a.write("EventTransition", map[string]any{
		"eventId": ev, "version": created["version"], "action": "PUBLISH",
	}, http.StatusOK)
	if got := itNum(t, anon.request("PublicEventList", map[string]any{}, http.StatusOK), "total"); got != 0 {
		t.Fatalf("unlisted published event appears in the public list (total=%d)", got)
	}

	// Opting in lists it at once with public metadata only.
	on := siteEventArgs(now, true)
	on["eventId"] = ev
	on["version"] = published["version"]
	updated := a.write("EventUpdate", on, http.StatusOK)
	if !itBool(t, updated, "publiclyListed") {
		t.Fatalf("EventUpdate response publiclyListed = false, want true")
	}
	page := anon.request("PublicEventList", map[string]any{}, http.StatusOK)
	if got := itNum(t, page, "total"); got != 1 {
		t.Fatalf("listed events = %d, want 1", got)
	}
	items, _ := page["items"].([]any)
	if len(items) != 1 {
		t.Fatalf("items = %d, want 1", len(items))
	}
	item, _ := items[0].(map[string]any)
	if itStr(t, item, "eventId") != ev {
		t.Fatalf("listed eventId = %v, want %s", item["eventId"], ev)
	}
	if !itBool(t, item, "registrationAvailable") {
		t.Fatalf("listed event registrationAvailable = false, want true (window is open)")
	}
	for _, k := range []string{"title", "startsAt", "endsAt", "timeZone", "registrationStartsAt", "registrationEndsAt"} {
		if _, ok := item[k]; !ok {
			t.Fatalf("public listing item misses %s: %+v", k, item)
		}
	}
	for _, k := range []string{"fields", "notice", "capacity", "allocatedCount", "version", "policy"} {
		if _, ok := item[k]; ok {
			t.Fatalf("public listing item leaks %s: %+v", k, item)
		}
	}
	detail := a.request("EventDetail", map[string]any{"eventId": ev}, http.StatusOK)
	if !itBool(t, detail, "publiclyListed") {
		t.Fatalf("EventDetail publiclyListed = false, want true")
	}

	// Turning it off removes it immediately; omitting the flag means off.
	off := siteEventArgs(now, false)
	off["eventId"] = ev
	off["version"] = updated["version"]
	a.write("EventUpdate", off, http.StatusOK)
	if got := itNum(t, anon.request("PublicEventList", map[string]any{}, http.StatusOK), "total"); got != 0 {
		t.Fatalf("event still listed after opting out (total=%d)", got)
	}

	// The site switch and the public origin are admin-only and validated.
	anon.write("BrandingSave", map[string]any{"version": 0, "name": "UniGate", "siteEnabled": true}, http.StatusUnauthorized)
	saved := a.write("BrandingSave", map[string]any{
		"version": 0, "name": "UniGate", "siteEnabled": false, "publicUrl": "https://unigate.example.com",
	}, http.StatusOK)
	if itBool(t, saved, "siteEnabled") || itStr(t, saved, "publicUrl") != "https://unigate.example.com" {
		t.Fatalf("saved site settings = %+v", saved)
	}
	got := anon.request("BrandingGet", map[string]any{}, http.StatusOK)
	if itBool(t, got, "siteEnabled") || itStr(t, got, "publicUrl") != "https://unigate.example.com" {
		t.Fatalf("public site settings not updated: %+v", got)
	}
	for _, bad := range []string{
		"unigate.example.com", "https://unigate.example.com/path", "https://unigate.example.com?x=1",
		"https://unigate.example.com/#top", "ftp://unigate.example.com", "https://user@unigate.example.com",
	} {
		a.write("BrandingSave", map[string]any{"version": 1, "name": "UniGate", "publicUrl": bad}, http.StatusUnprocessableEntity)
	}
	if itStr(t, anon.request("BrandingGet", map[string]any{}, http.StatusOK), "publicUrl") != "https://unigate.example.com" {
		t.Fatalf("a rejected publicUrl changed the stored value")
	}

	// A trailing slash is accepted and normalised; clearing restores defaults.
	saved2 := a.write("BrandingSave", map[string]any{
		"version": 1, "name": "UniGate", "siteEnabled": true, "publicUrl": "https://unigate.example.com/",
	}, http.StatusOK)
	if !itBool(t, saved2, "siteEnabled") || itStr(t, saved2, "publicUrl") != "https://unigate.example.com" {
		t.Fatalf("normalised site settings = %+v", saved2)
	}
	cleared := a.write("BrandingSave", map[string]any{"version": 2, "name": "UniGate"}, http.StatusOK)
	if itBool(t, cleared, "siteEnabled") {
		t.Fatalf("omitted siteEnabled must save as off: %+v", cleared)
	}
	if _, ok := cleared["publicUrl"]; ok {
		t.Fatalf("cleared publicUrl must be omitted: %+v", cleared)
	}
	if got := itNum(t, cleared, "version"); got != 3 {
		t.Fatalf("cleared version = %d, want 3", got)
	}
}
