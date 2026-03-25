-- OpenRTB 2.6 field extensions
-- Requires PostgreSQL >= 11 (metadata-only DEFAULT, no table rewrite)
-- Idempotent: all statements use IF NOT EXISTS / IF EXISTS guards

-- Apps: OpenRTB App object fields
ALTER TABLE apps ADD COLUMN IF NOT EXISTS storeurl TEXT
  CHECK (storeurl IS NULL OR storeurl ~ '^https?://');
ALTER TABLE apps ADD COLUMN IF NOT EXISTS cat TEXT[]
  CHECK (cat IS NULL OR array_length(cat, 1) > 0);
ALTER TABLE apps ADD COLUMN IF NOT EXISTS publisher JSONB
  CHECK (publisher IS NULL OR jsonb_typeof(publisher) = 'object');
ALTER TABLE apps ADD COLUMN IF NOT EXISTS privacy JSONB
  CHECK (privacy IS NULL OR jsonb_typeof(privacy) = 'object');

-- Placements: format-specific RTB config
ALTER TABLE placements ADD COLUMN IF NOT EXISTS rtb_config JSONB
  CHECK (rtb_config IS NULL OR jsonb_typeof(rtb_config) = 'object');
ALTER TABLE placements ADD COLUMN IF NOT EXISTS banner_sizes JSONB
  CHECK (banner_sizes IS NULL OR jsonb_typeof(banner_sizes) = 'array');
ALTER TABLE placements ADD COLUMN IF NOT EXISTS video_config JSONB
  CHECK (video_config IS NULL OR jsonb_typeof(video_config) = 'object');
ALTER TABLE placements ADD COLUMN IF NOT EXISTS native_config JSONB
  CHECK (native_config IS NULL OR jsonb_typeof(native_config) = 'object');
ALTER TABLE placements ADD COLUMN IF NOT EXISTS privacy JSONB
  CHECK (privacy IS NULL OR jsonb_typeof(privacy) = 'object');

-- Deals: OpenRTB auction semantics
ALTER TABLE deals ADD COLUMN IF NOT EXISTS rtb_config JSONB
  CHECK (rtb_config IS NULL OR jsonb_typeof(rtb_config) = 'object');

-- Rules: Private marketplace flag
ALTER TABLE rules ADD COLUMN IF NOT EXISTS private_auction BOOLEAN DEFAULT false;
