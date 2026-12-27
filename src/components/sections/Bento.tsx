import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { GALLERY_PHOTOS } from '../../content/gallery.ts';
import { SERVICES } from '../../content/services.ts';
import { WORK_VIDEOS } from '../../content/videos.ts';
import { useInView, useMotionOk } from '../../lib/hooks.ts';
import { buildMapsDirectionsHref } from '../../lib/phone.ts';
import { servicePath, workPath } from '../../lib/routes.ts';
import { ArrowUpRightIcon, PauseIcon, PlayIcon } from '../ui/Icons.tsx';
import { AppLink } from '../ui/Link.tsx';
import { Reveal, SplitHeading } from '../ui/Reveal.tsx';
import { SlidingWindowHero } from '../window/SlidingWindowHero.tsx';

/** Muted clip that downloads and plays only while it is on screen. */
export function LoopVideo({ id, label, locale, onEnded }: { id: string; label: string; locale: Locale; onEnded?: () => void }) {
  const { motion } = getCopy(locale);
  const ref = useRef<HTMLVideoElement>(null);
  const motionOk = useMotionOk();
  const visible = useInView(ref, { threshold: 0.35 });
  const [paused, setPaused] = useState(false);
  const [asked, setAsked] = useState(false); // pressed play with reduced motion
  const run = visible && !paused && (motionOk || asked);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (run) void video.play().catch(() => {});
    else video.pause();
  }, [run, id]);

  return (
    <>
      <video key={id} ref={ref} muted playsInline loop={!onEnded} preload="none" poster={`/videos/${id}.jpg`} aria-label={label} onEnded={onEnded}>
        <source src={`/videos/${id}.mp4`} type="video/mp4" />
      </video>
      <button
        type="button"
        className="round"
        aria-label={`${run ? motion.pause : motion.play}: ${label}`}
        onClick={() => {
          if (run) setPaused(true);
          else { setPaused(false); setAsked(true); }
        }}
      >
        {run ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  );
}

function StepsCard({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const b = copy.bento;
  const ringsRef = useRef<HTMLUListElement>(null);
  const seen = useInView(ringsRef, { once: true, threshold: 0.6 });
  const motionOk = useMotionOk();
  const [index, setIndex] = useState(0);
  const video = WORK_VIDEOS[index] ?? WORK_VIDEOS[0]!;
  const full = seen || !motionOk;

  return (
    <Reveal className="card glow bento-tall">
      <div className="flex items-start justify-between gap-3">
        <p><span className="num">{b.stepsNumber}</span><span className="num-unit">{b.stepsUnit}</span></p>
        <div className="vid-dots" role="group" aria-label={b.showVideo}>
          {WORK_VIDEOS.map((v, i) => (
            <button key={v.id} type="button" aria-pressed={i === index} aria-label={`${b.showVideo}: ${v.caption[locale]}`} onClick={() => setIndex(i)} />
          ))}
        </div>
      </div>
      <p className="bento-text">{b.stepsTextBefore}<b>{b.stepsTextBold}</b>{b.stepsTextAfter}</p>
      <div className="browser">
        <div className="browser-bar"><i /><i /><i /><span>{video.caption[locale]}</span></div>
        <div className="browser-view">
          <LoopVideo id={video.id} label={video.caption[locale]} locale={locale} onEnded={() => setIndex((index + 1) % WORK_VIDEOS.length)} />
        </div>
      </div>
      <ul ref={ringsRef} className="rings">
        {copy.process.stages.map((stage, i) => (
          <li key={stage.id} className={full ? 'on' : ''}>
            <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <circle cx="22" cy="22" r="19" stroke="rgb(255 255 255 / 0.1)" strokeWidth="2.5" />
              <text x="22" y="26" textAnchor="middle" fontSize="12" fill="#fff">{stage.index}</text>
              <circle cx="22" cy="22" r="19" pathLength={1} stroke="#d9a978" strokeWidth="2.5" strokeLinecap="round" transform="rotate(-90 22 22)" style={{ transitionDelay: `${i * 0.25}s` }} />
            </svg>
            {stage.title}
          </li>
        ))}
      </ul>
      <AppLink href={`${servicePath(locale, 'aluminium-windows')}#process`} className="text-link mt-2 self-start small">
        {b.stepsLink} <ArrowUpRightIcon />
      </AppLink>
    </Reveal>
  );
}

export function Bento({ locale }: { locale: Locale }) {
  const copy = getCopy(locale);
  const b = copy.bento;
  return (
    <section aria-labelledby="bento-heading" className="later pb-16">
      <div className="wrap centre mb-10">
        <SplitHeading id="bento-heading" lines={[b.heading]} />
        <p className="lead mt-3">{copy.workshop.lead}</p>
      </div>
      <div className="bento">
        <StepsCard locale={locale} />
        <div className="bento-side">
          <Reveal className="card glow bento-wide" delay={0.06}>
            <div>
              <span className="num">{b.shutterNumber}</span>
              <p className="bento-text">{b.shutterText}</p>
            </div>
            <div><SlidingWindowHero locale={locale} /></div>
          </Reveal>
          <Reveal className="card bento-small" delay={0.1}>
            <div className="dots" aria-hidden="true">{SERVICES.map((s) => <i key={s.slug} />)}</div>
            <p><span className="num">{SERVICES.length}</span><br />{b.kindsText}</p>
          </Reveal>
          <Reveal className="card bento-small" delay={0.14}>
            <AppLink href={workPath(locale)} className="stretch flex items-center gap-1">{b.seeWork} <ArrowUpRightIcon /></AppLink>
            <p><span className="num">{GALLERY_PHOTOS.length}</span><br />{b.photosText}</p>
          </Reveal>
          <Reveal className="card bento-small" delay={0.18}>
            <a href={buildMapsDirectionsHref()} target="_blank" rel="noopener noreferrer" className="stretch flex items-center gap-1">{b.directions} <ArrowUpRightIcon /></a>
            <p><span className="num whitespace-nowrap">{b.hoursNumber}</span><br />{b.hoursText}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
