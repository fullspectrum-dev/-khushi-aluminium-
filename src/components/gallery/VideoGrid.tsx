import type { Locale } from '../../content/business.ts';
import type { WorkVideo } from '../../content/videos.ts';

/** Muted work clips. Nothing downloads beyond the poster until the visitor presses play. */
export function VideoGrid({ videos, locale }: { videos: readonly WorkVideo[]; locale: Locale }) {
  return (
    <div className="vids">
      {videos.map((video) => (
        <figure key={video.id}>
          <video controls muted playsInline preload="none" poster={`/videos/${video.id}.jpg`} width={video.width} height={video.height} aria-label={video.caption[locale]}>
            <source src={`/videos/${video.id}.mp4`} type="video/mp4" />
          </video>
          <figcaption>{video.caption[locale]}</figcaption>
        </figure>
      ))}
    </div>
  );
}
