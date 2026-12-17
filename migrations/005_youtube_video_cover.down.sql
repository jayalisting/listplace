-- ============================================================================
-- MIGRATION: 005_youtube_video_cover.down.sql
-- PURPOSE: Rollback YouTube video tour URL and cover media selection columns
-- ============================================================================

SET search_path TO public, neon_auth;

ALTER TABLE properties DROP COLUMN IF EXISTS youtube_url;
ALTER TABLE properties DROP COLUMN IF EXISTS cover_media;
