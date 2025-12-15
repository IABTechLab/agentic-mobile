# Creative Protocol

> **Status:** Planned for v2.0

Manages creative assets and formats.

## Tasks

| Task | Description | Status |
|------|-------------|--------|
| `creative/list` | List creatives | Planned |
| `creative/upload` | Upload creative asset | Planned |
| `creative/preview` | Generate preview | Planned |
| `creative/list_formats` | List supported formats | Planned |

---

## creative/list

List creatives with optional filtering.

### Request (Draft)

```typescript
interface ListCreativesRequest {
  campaign_id?: string
  type?: "IMAGE" | "VIDEO" | "HTML" | "NATIVE"
  status?: "PENDING" | "APPROVED" | "REJECTED"
  limit?: number
  offset?: number
}
```

### Response (Draft)

```typescript
interface ListCreativesResponse {
  creatives: Creative[]
  total: number
}
```

---

## creative/upload

Upload a new creative asset.

### Request (Draft)

```typescript
interface UploadCreativeRequest {
  campaign_id: string
  name: string
  type: "IMAGE" | "VIDEO" | "HTML" | "NATIVE"
  format_id: string            // From list_formats

  // One of:
  asset_url?: string           // URL to asset
  asset_data?: string          // Base64 encoded data

  // For native
  native_assets?: {
    title?: string
    description?: string
    cta?: string
    icon_url?: string
    image_url?: string
  }

  click_url: string
  tracking_urls?: string[]
}
```

### Response (Draft)

```typescript
interface UploadCreativeResponse {
  creative: Creative
}
```

---

## creative/preview

Generate a preview of a creative.

### Request (Draft)

```typescript
interface PreviewCreativeRequest {
  creative_id: string
  device?: "PHONE" | "TABLET"
  os?: "IOS" | "ANDROID"
}
```

### Response (Draft)

```typescript
interface PreviewCreativeResponse {
  preview_url: string          // URL to rendered preview
  expires_at: string           // Preview URL expiration
}
```

---

## creative/list_formats

List supported creative formats.

### Request (Draft)

```typescript
interface ListFormatsRequest {
  placement_type?: "BANNER" | "INTERSTITIAL" | "REWARDED" | "NATIVE"
}
```

### Response (Draft)

```typescript
interface ListFormatsResponse {
  formats: CreativeFormat[]
}
```

---

## Schemas (Draft)

### Creative

```typescript
interface Creative {
  id: string
  campaign_id: string
  name: string

  type: "IMAGE" | "VIDEO" | "HTML" | "NATIVE"
  format_id: string
  format_name: string          // e.g., "320x50", "300x250"

  asset_url: string
  click_url: string
  tracking_urls?: string[]

  // For native
  native_assets?: {
    title?: string
    description?: string
    cta?: string
    icon_url?: string
    image_url?: string
  }

  status: "PENDING" | "APPROVED" | "REJECTED"
  rejection_reason?: string

  created_at: string
  updated_at: string
}
```

### CreativeFormat

```typescript
interface CreativeFormat {
  id: string
  name: string                 // "Medium Rectangle", "Leaderboard"
  width: number
  height: number

  supported_types: ("IMAGE" | "VIDEO" | "HTML")[]
  placement_types: ("BANNER" | "INTERSTITIAL" | "REWARDED" | "NATIVE")[]

  specs: {
    max_file_size_kb: number
    supported_mime_types: string[]
    min_duration_sec?: number  // For video
    max_duration_sec?: number  // For video
  }
}
```

---

## Standard Formats (Draft)

| Format | Size | Types | Placements |
|--------|------|-------|------------|
| Banner | 320x50 | Image, HTML | Banner |
| Large Banner | 320x100 | Image, HTML | Banner |
| MREC | 300x250 | Image, HTML, Video | Banner, Interstitial |
| Leaderboard | 728x90 | Image, HTML | Banner |
| Interstitial Portrait | 320x480 | Image, HTML, Video | Interstitial |
| Interstitial Landscape | 480x320 | Image, HTML, Video | Interstitial |
| Rewarded Video | 16:9 | Video | Rewarded |
| Native Small | Flexible | Native | Native |
| Native Medium | Flexible | Native | Native |

---

## Example Workflow (Draft)

```typescript
// 1. List available formats
const formats = await client.creative.listFormats({
  placement_type: "BANNER"
});

// 2. Upload creative
const creative = await client.creative.upload({
  campaign_id: "camp_123",
  name: "Holiday Banner",
  type: "IMAGE",
  format_id: "fmt_mrec",
  asset_url: "https://cdn.example.com/banners/holiday_300x250.png",
  click_url: "https://example.com/holiday-sale"
});

// 3. Preview
const preview = await client.creative.preview({
  creative_id: creative.id,
  device: "PHONE",
  os: "IOS"
});

console.log(`Preview: ${preview.preview_url}`);

// 4. Check approval status
const updated = await client.creative.list({
  campaign_id: "camp_123"
});

for (const c of updated.creatives) {
  console.log(`${c.name}: ${c.status}`);
  if (c.status === "REJECTED") {
    console.log(`  Reason: ${c.rejection_reason}`);
  }
}
```

---

## Notes

- This protocol is planned for v2.0
- Schemas are draft and subject to change
- Creative review/approval is handled asynchronously
- Feedback welcome via GitHub issues
