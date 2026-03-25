-- Rollback: OpenRTB 2.6 field extensions
-- Reverse order of 002_rtb_extensions.sql

ALTER TABLE rules DROP COLUMN IF EXISTS private_auction;
ALTER TABLE deals DROP COLUMN IF EXISTS rtb_config;
ALTER TABLE placements DROP COLUMN IF EXISTS privacy;
ALTER TABLE placements DROP COLUMN IF EXISTS native_config;
ALTER TABLE placements DROP COLUMN IF EXISTS video_config;
ALTER TABLE placements DROP COLUMN IF EXISTS banner_sizes;
ALTER TABLE placements DROP COLUMN IF EXISTS rtb_config;
ALTER TABLE apps DROP COLUMN IF EXISTS privacy;
ALTER TABLE apps DROP COLUMN IF EXISTS publisher;
ALTER TABLE apps DROP COLUMN IF EXISTS cat;
ALTER TABLE apps DROP COLUMN IF EXISTS storeurl;
