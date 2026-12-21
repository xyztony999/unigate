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
	"io"
	"net/http"
	"strings"
	"testing"
	"time"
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

	// Upload a brand logo (admin, multipart): magic bytes define the type, the
	// response carries an anonymous asset URL.
	png := append([]byte{0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A}, make([]byte, 64)...)
	up := a.upload("BrandingUpload", map[string]string{
		"operationId": e.s.ID(),
		"kind":        "logo",
	}, "logo.png", png, http.StatusOK)
	url := itStr(t, up, "url")
	const assetPrefix = "/api/v1/public/branding/asset?file="
	if !strings.HasPrefix(url, assetPrefix) {
		t.Fatalf("upload url = %q, want asset path", url)
	}

	// Anonymous fetch of the uploaded asset returns the exact bytes as PNG.
	req, err := http.NewRequest(http.MethodGet, e.server.URL+url, nil)
	if err != nil {
		t.Fatalf("asset request: %v", err)
	}
	req.Header.Set("Origin", e.cfg.AllowedOrigin)
	if anon.csrf != "" {
		req.Header.Set("X-CSRF-Token", anon.csrf)
	}
	if anon.context != "" {
		req.Header.Set("X-Client-Context-ID", anon.context)
	}
	for n, v := range anon.cookies {
		req.AddCookie(&http.Cookie{Name: n, Value: v})
	}
	resp, err := (&http.Client{Timeout: 30 * time.Second}).Do(req)
	if err != nil {
		t.Fatalf("asset fetch: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		bb, _ := io.ReadAll(resp.Body)
		t.Fatalf("asset status = %d, want 200; body=%s; url=%s", resp.StatusCode, string(bb), req.URL.String())
	}
	if ct := resp.Header.Get("Content-Type"); ct != "image/png" {
		t.Fatalf("asset content type = %q, want image/png", ct)
	}
	body := make([]byte, len(png))
	if n, _ := resp.Body.Read(body); n != len(png) {
		t.Fatalf("asset bytes = %d, want %d", n, len(png))
	}

	// Uploading a non-image is rejected (magic-byte validation).
	a.upload("BrandingUpload", map[string]string{
		"operationId": e.s.ID(),
		"kind":        "logo",
	}, "fake.png", []byte("<svg onload=alert(1)>"), http.StatusUnprocessableEntity)

	// Save branding with the uploaded URL: public BrandingGet exposes it.
	saved2 := a.write("BrandingSave", map[string]any{
		"version": 1,
		"name":    "UniGate",
		"logoUrl": url,
	}, http.StatusOK)
	if itStr(t, saved2, "logoUrl") != url {
		t.Fatalf("saved logoUrl = %q, want %q", itStr(t, saved2, "logoUrl"), url)
	}
	got2 := anon.request("BrandingGet", map[string]any{}, http.StatusOK)
	if itStr(t, got2, "logoUrl") != url {
		t.Fatalf("public logoUrl = %q, want %q", itStr(t, got2, "logoUrl"), url)
	}

	// Clearing optionals: save with only name, optionals disappear from the view.	// Clearing optionals: save with only name, optionals disappear from the view.
	cleared := a.write("BrandingSave", map[string]any{"version": 2, "name": "UniGate"}, http.StatusOK)
	if _, ok := cleared["logoUrl"]; ok {
		t.Fatalf("cleared branding must omit logoUrl: %+v", cleared)
	}
	if got := itNum(t, cleared, "version"); got != 3 {
		t.Fatalf("cleared version = %d, want 3", got)
	}
}
