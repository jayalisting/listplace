export type CoverMediaType = "image" | "youtube"

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/

export const DEFAULT_PROPERTY_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"

/**
 * Extracts a validated 11-character YouTube video ID from standard watch,
 * share (youtu.be), Shorts, Embed, or Live URLs, or a raw video ID.
 */
export function extractYouTubeVideoId(input?: string | null): string | null {
  if (!input || typeof input !== "string") return null
  const trimmed = input.trim()
  if (!trimmed) return null

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed
  }

  let parsed: URL
  try {
    parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  const host = parsed.hostname.replace(/^www\./, "").replace(/^m\./, "").toLowerCase()

  if (host === "youtu.be") {
    const candidate = parsed.pathname.split("/").filter(Boolean)[0]
    return candidate && YOUTUBE_ID_REGEX.test(candidate) ? candidate : null
  }

  if (
    host === "youtube.com" ||
    host === "music.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    const vParam = parsed.searchParams.get("v")
    if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
      return vParam
    }

    const segments = parsed.pathname.split("/").filter(Boolean)
    if (
      segments.length >= 2 &&
      ["embed", "shorts", "live", "v", "watch"].includes(segments[0]) &&
      YOUTUBE_ID_REGEX.test(segments[1])
    ) {
      return segments[1]
    }
  }

  return null
}

/**
 * Canonicalizes any valid YouTube link into a clean watch URL.
 */
export function normalizeYouTubeUrl(input?: string | null): string | undefined {
  const id = extractYouTubeVideoId(input)
  return id ? `https://www.youtube.com/watch?v=${id}` : undefined
}

/**
 * Returns the embeddable YouTube iframe URL for a given video link or ID.
 */
export function getYouTubeEmbedUrl(
  input?: string | null,
  options?: { autoplay?: boolean; mute?: boolean }
): string | null {
  const id = extractYouTubeVideoId(input)
  if (!id) return null

  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  })

  if (options?.autoplay) params.set("autoplay", "1")
  if (options?.mute) params.set("mute", "1")

  return `https://www.youtube.com/embed/${id}?${params.toString()}`
}

/**
 * Returns the high-quality thumbnail image URL for a YouTube video.
 * hqdefault.jpg is guaranteed to exist across standard videos and Shorts.
 */
export function getYouTubeThumbnailUrl(
  input?: string | null,
  quality: "hqdefault" | "mqdefault" | "sddefault" | "maxresdefault" = "hqdefault"
): string | null {
  const id = extractYouTubeVideoId(input)
  return id ? `https://i.ytimg.com/vi/${id}/${quality}.jpg` : null
}

export interface ListingCoverPreview {
  src: string
  isVideoCover: boolean
  hasVideo: boolean
  youtubeId: string | null
}

/**
 * Resolves the listing card cover thumbnail and video state uniformly across
 * Home, Category grids, Admin tables, and Related Properties.
 */
export function getListingCoverPreview(property: {
  images?: string[]
  youtubeUrl?: string | null
  coverMedia?: CoverMediaType | null
}): ListingCoverPreview {
  const youtubeId = extractYouTubeVideoId(property.youtubeUrl)
  const hasVideo = Boolean(youtubeId)
  const firstImage =
    Array.isArray(property.images) && property.images.length > 0 && property.images[0]
      ? property.images[0]
      : null

  const shouldUseVideoCover =
    Boolean(youtubeId) && (property.coverMedia === "youtube" || !firstImage)

  if (shouldUseVideoCover && youtubeId) {
    return {
      src: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
      isVideoCover: true,
      hasVideo: true,
      youtubeId,
    }
  }

  return {
    src: firstImage || DEFAULT_PROPERTY_FALLBACK_IMAGE,
    isVideoCover: false,
    hasVideo,
    youtubeId,
  }
}
