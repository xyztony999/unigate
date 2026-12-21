package store

import "context"

// BrandingID is the fixed singleton row id seeded by migration 0002 (ADR-049).
const BrandingID = "00000000-0000-4000-8000-000000000001"

// Branding loads the singleton branding row (404 when absent — seeded by
// migration, so absence is a deployment defect).
func (s *Store) Branding(ctx context.Context, sc *Scope) (map[string]any, error) {
	return s.Row(ctx, sc, "select * from ug_branding where id=$1", BrandingID)
}

// BrandingForUpdate locks the singleton row for an optimistic save.
func (s *Store) BrandingForUpdate(ctx context.Context, sc *Scope) (map[string]any, error) {
	return s.Row(ctx, sc, "select * from ug_branding where id=$1 for update", BrandingID)
}

// SaveBranding persists the presentation fields and bumps the version.
func (s *Store) SaveBranding(ctx context.Context, sc *Scope, name, logo, favicon, tagline string, version any) (map[string]any, error) {
	return s.Row(ctx, sc,
		"update ug_branding set name=$1,logo_url=nullif($2,''),favicon_url=nullif($3,''),tagline=nullif($4,''),version=version+1 where id=$5 and version=$6 returning *",
		name, logo, favicon, tagline, BrandingID, version)
}
