import { Play } from "lucide-react"
import type { ListingCoverPreview } from "@/lib/youtube"

export default function ListingVideoBadge({
  cover,
}: {
  cover: ListingCoverPreview
}) {
  if (!cover.hasVideo) return null

  return (
    <div
      className={`absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full text-[10px] font-bold backdrop-blur-md flex items-center gap-1 shadow-md border ${
        cover.isVideoCover
          ? "bg-red-600/95 text-white border-red-400/50"
          : "bg-black/75 text-white border-white/20"
      }`}
    >
      <Play className="w-2.5 h-2.5 fill-white" />
      <span>{cover.isVideoCover ? "Video Cover" : "Video"}</span>
    </div>
  )
}
