-- ============================================================================
-- MIGRATION: 005_youtube_video_cover.up.sql
-- PURPOSE: Add YouTube video tour URL and explicit cover media selection
-- ============================================================================

SET search_path TO public, neon_auth;

ALTER TABLE properties ADD COLUMN IF NOT EXISTS youtube_url TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS cover_media VARCHAR(20) DEFAULT 'image';
