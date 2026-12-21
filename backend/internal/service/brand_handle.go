package service

import (
	"context"

	"unigate/backend/internal/errcode"
	"unigate/backend/internal/store"
)

// handleBrand routes the branding operations (ADR-049, contract v0.4.0):
// BrandingGet is a public anonymous read; BrandingSave is admin-only with an
// optimistic version. Branding carries no event-scoped business data.
func (svc *Service) handleBrand(ctx context.Context, sc *store.Scope, op string, r map[string]any, c *Req, entry string) (any, error) {
	switch op {
	case "BrandingGet":
		b, err := svc.S.Branding(ctx, sc)
		if err != nil {
			return nil, err
		}
		return svc.brandingView(b), nil

	case "BrandingSave":
		if err := c.RequireAdmin(); err != nil {
			return nil, err
		}
		b, err := svc.S.BrandingForUpdate(ctx, sc)
		if err != nil {
			return nil, err
		}
		if err := store.Version(b, r["version"]); err != nil {
			return nil, err
		}
		row, err := svc.S.SaveBranding(ctx, sc,
			store.StrOrEmpty(r["name"]),
			store.StrOrEmpty(r["logoUrl"]),
			store.StrOrEmpty(r["faviconUrl"]),
			store.StrOrEmpty(r["tagline"]),
			b["version"])
		if err != nil {
			return nil, err
		}
		return svc.brandingView(row), nil
	}
	return nil, errcode.New(404, "RESOURCE_NOT_FOUND", "未找到接口")
}

// brandingView builds the BrandingView payload. Optional fields keep their
// keys with NULL when unset (same as EventPublicView.venue): the contract
// validator accepts NULL for minLength optionals but rejects absent keys.
// Clients treat NULL as "not configured" and fall back to defaults.
func (svc *Service) brandingView(b map[string]any) map[string]any {
	return store.Map(
		"name", store.StrOrEmpty(b["name"]),
		"logoUrl", b["logo_url"],
		"faviconUrl", b["favicon_url"],
		"tagline", b["tagline"],
		"version", b["version"],
	)
}
