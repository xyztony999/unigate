package service

import (
	"context"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"unigate/backend/internal/errcode"
	"unigate/backend/internal/store"
)

// handleBrand routes the branding operations (ADR-049, contract v0.4.0;
// ADR-050 adds the site switch and public origin):
// BrandingGet is a public anonymous read; BrandingSave is admin-only with an
// optimistic version. Branding carries no event-scoped business data.
func (svc *Service) handleBrand(ctx context.Context, sc *store.Scope, op string, r map[string]any, c *Req, entry string) (any, error) {
	switch op {
	case "BrandingUpload":
		if err := c.RequireAdmin(); err != nil {
			return nil, err
		}
		up, ok := r["file"].(UploadFile)
		if !ok || len(up.Data) == 0 {
			return nil, errcode.New(422, "FILE_VALIDATION_FAILED", "请选择要上传的品牌图片")
		}
		if len(up.Data) > 2<<20 {
			return nil, errcode.New(422, "FILE_VALIDATION_FAILED", "品牌图片请小于 2MB")
		}
		kind := store.StrOrEmpty(r["kind"])
		if kind != "logo" && kind != "favicon" {
			return nil, errcode.New(422, "FILE_VALIDATION_FAILED", "图片用途不正确")
		}
		ext, _, ok := sniffImage(up.Data)
		if !ok {
			return nil, errcode.New(422, "FILE_VALIDATION_FAILED", "仅支持 PNG/JPEG/WebP/ICO 图片")
		}
		storage, err := filepath.Abs(svc.Cfg.StorageDirectory)
		if err != nil {
			return nil, err
		}
		dir := filepath.Join(storage, "branding")
		if err := os.MkdirAll(dir, 0o755); err != nil {
			return nil, err
		}
		name := strings.ReplaceAll(svc.S.ID(), "-", "") + "." + ext
		if err := os.WriteFile(filepath.Join(dir, name), up.Data, 0o644); err != nil {
			return nil, err
		}
		return store.Map("url", "/api/v1/public/branding/asset?file="+name), nil

	case "BrandingAsset":
		name := store.StrOrEmpty(r["file"])
		if !brandingAssetRe.MatchString(name) {
			return nil, errcode.New(404, "RESOURCE_NOT_FOUND", "未找到图片")
		}
		storage, err := filepath.Abs(svc.Cfg.StorageDirectory)
		if err != nil {
			return nil, err
		}
		path := filepath.Clean(filepath.Join(storage, "branding", name))
		if !strings.HasPrefix(path, filepath.Join(storage, "branding")+string(os.PathSeparator)) {
			return nil, errcode.New(404, "RESOURCE_NOT_FOUND", "未找到图片")
		}
		data, err := os.ReadFile(path)
		if err != nil {
			return nil, errcode.New(404, "RESOURCE_NOT_FOUND", "未找到图片")
		}
		return Binary{Data: data, ContentType: assetContentType(name), Filename: name}, nil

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
		siteOn, err := siteFlag(r["siteEnabled"])
		if err != nil {
			return nil, err
		}
		publicURL, err := publicOrigin(r["publicUrl"])
		if err != nil {
			return nil, err
		}
		row, err := svc.S.SaveBranding(ctx, sc,
			store.StrOrEmpty(r["name"]),
			store.StrOrEmpty(r["logoUrl"]),
			store.StrOrEmpty(r["faviconUrl"]),
			store.StrOrEmpty(r["tagline"]),
			siteOn,
			publicURL,
			b["version"])
		if err != nil {
			return nil, err
		}
		return svc.brandingView(row), nil
	}
	return nil, errcode.New(404, "RESOURCE_NOT_FOUND", "未找到接口")
}

// siteFlag reads the optional "show project introduction" switch (ADR-050).
// The save is a full replace like the other optionals, so an absent flag is off.
func siteFlag(v any) (bool, error) {
	if v == nil {
		return false, nil
	}
	on, ok := v.(bool)
	if !ok {
		return false, errcode.New(422, "VALIDATION_FAILED", "官网开关格式不正确")
	}
	return on, nil
}

// publicOrigin validates the optional public origin (ADR-050): an absolute
// http(s) origin with no path, query, fragment or userinfo. A trailing slash is
// dropped so clients can append "/e/..." directly; empty means not configured.
func publicOrigin(v any) (string, error) {
	raw := strings.TrimSpace(store.StrOrEmpty(v))
	if raw == "" {
		return "", nil
	}
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" || u.User != nil ||
		(u.Path != "" && u.Path != "/") || u.RawQuery != "" || u.ForceQuery || strings.ContainsAny(raw, "?#") {
		return "", errcode.New(422, "VALIDATION_FAILED", "站点对外地址需为含协议的源，例如 https://unigate.example.com，不带路径")
	}
	return strings.TrimSuffix(raw, "/"), nil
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
		"siteEnabled", flagOf(b["site_enabled"]),
		"publicUrl", b["public_url"],
		"version", b["version"],
	)
}

// brandingAssetRe accepts only our own generated names: 32 hex chars plus a
// supported image extension. Anything else is a 404, never a directory read.
var brandingAssetRe = regexp.MustCompile(`^[0-9a-f]{32}\.(png|jpg|webp|ico)$`)

// sniffImage detects the image type from magic bytes (never from the client
// filename). SVG is deliberately unsupported: served same-origin it could
// carry scripts.
func sniffImage(data []byte) (ext string, contentType string, ok bool) {
	switch {
	case len(data) >= 8 && data[0] == 0x89 && data[1] == 0x50 && data[2] == 0x4E && data[3] == 0x47:
		return "png", "image/png", true
	case len(data) >= 3 && data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF:
		return "jpg", "image/jpeg", true
	case len(data) >= 12 && string(data[0:4]) == "RIFF" && string(data[8:12]) == "WEBP":
		return "webp", "image/webp", true
	case len(data) >= 4 && data[0] == 0x00 && data[1] == 0x00 && data[2] == 0x01 && data[3] == 0x00:
		return "ico", "image/x-icon", true
	}
	return "", "", false
}

// assetContentType maps a validated asset filename to its content type.
func assetContentType(name string) string {
	switch {
	case strings.HasSuffix(name, ".png"):
		return "image/png"
	case strings.HasSuffix(name, ".jpg"):
		return "image/jpeg"
	case strings.HasSuffix(name, ".webp"):
		return "image/webp"
	}
	return "image/x-icon"
}
