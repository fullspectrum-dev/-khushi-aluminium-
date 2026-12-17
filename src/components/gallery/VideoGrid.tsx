import type { Locale } from '../../content/business.ts';
import type { WorkVideo } from '../../content/videos.ts';

/** Muted work clips. Nothing downloads beyond the poster until the visitor presses play. */
export function VideoGrid({ videos, locale }: { videos: readonly WorkVideo[]; locale: Locale }) {
  return (
    <div className="grid grid-cols-2 items-start gap-4 sm:gap-6 lg:grid-cols-4">
      {videos.map((video) => (
        <figure key={video.id} className="m-0">
          <video
            controls
            muted
            playsInline
            preload="none"
            poster={`/videos/${video.id}.jpg`}
            width={video.width}
            height={video.height}
            aria-label={video.caption[locale]}
            className="block aspect-square w-full rounded-md border border-alu/35 bg-black object-contain"
          >
            <source src={`/videos/${video.id}.mp4`} type="video/mp4" />
          </video>
          <figcaption className="mt-2 font-hand text-sm text-alu">{video.caption[locale]}</figcaption>
        </figure>
      ))}
    </div>
  );
}
