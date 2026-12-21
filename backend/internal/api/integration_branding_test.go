package api

// PostgreSQL integration tests (HTTP level, frozen wire contract) for the
// platform branding operations (ADR-049, contract v0.4.0): anonymous
// BrandingGet, admin BrandingSave with immediate visibility, optimistic
// version conflict, and the admin-only save guard.
//
// Run with:
//
//	set -a; . ../.local/go-test.env; set +a
//	go test ./internal/api/ -run TestIntegrationBranding -v
import (
	"net/http"
	"testing"
)

func TestIntegrationBrandingLifecycle(t *testing.T) {
	e := integrationEnv(t)
	e.reset(t)
	a := e.readyAdmin(t)

	// Anonymous read before any customization: default UniGate, no optional keys.
	anon := e.browser(t)
	anon.bootstrap()
	def := anon.request("BrandingGet", map[string]any{}, http.StatusOK)
	if got := itStr(t, def, "name"); got != "UniGate" {
		t.Fatalf("default branding name = %q, want UniGate", got)
	}
	if _, ok := def["logoUrl"]; ok {
		t.Fatalf("default branding must omit logoUrl: %+v", def)
	}

	// Anonymous save is rejected (admin-only mutation).
	anon.write("BrandingSave", map[string]any{"version": 0, "name": "X"}, http.StatusUnauthorized)

	// Admin save: immediate effect, version bumps 0 -> 1.
	saved := a.write("BrandingSave", map[string]any{
		"version":     0,
		"name":        "城东大学迎新",
		"logoUrl":     "https://cdn.example.test/logo.png",
		"faviconUrl":  "https://cdn.example.test/favicon.ico",
		"tagline":     "新生见面会，一站报名",
	}, http.StatusOK)
	if got := itStr(t, saved, "name"); got != "城东大学迎新" {
		t.Fatalf("saved name = %q", got)
	}
	if got := itNum(t, saved, "version"); got != 1 {
		t.Fatalf("saved version = %d, want 1", got)
	}
	if got := itStr(t, saved, "logoUrl"); got != "https://cdn.example.test/logo.png" {
		t.Fatalf("saved logoUrl = %q", got)
	}

	// Anonymous read immediately reflects the save, all four fields present.
	got := anon.request("BrandingGet", map[string]any{}, http.StatusOK)
	if itStr(t, got, "name") != "城东大学迎新" || itStr(t, got, "tagline") != "新生见面会，一站报名" {
		t.Fatalf("public branding not updated: %+v", got)
	}

	// Stale version save conflicts (409 canonical VERSION_CONFLICT).
	a.write("BrandingSave", map[string]any{"version": 0, "name": "旧版本"}, http.StatusConflict)

	// Clearing optionals: save with only name, optionals disappear from the view.
	cleared := a.write("BrandingSave", map[string]any{"version": 1, "name": "UniGate"}, http.StatusOK)
	if _, ok := cleared["logoUrl"]; ok {
		t.Fatalf("cleared branding must omit logoUrl: %+v", cleared)
	}
	if got := itNum(t, cleared, "version"); got != 2 {
		t.Fatalf("cleared version = %d, want 2", got)
	}
}
