import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { useRouter } from '../../lib/router-context.tsx';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { ArrowRightIcon } from '../ui/Icons.tsx';
import { Footer } from './Footer.tsx';
import { Header } from './Header.tsx';

function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = 0;
      const run = document.documentElement.scrollHeight - window.innerHeight;
      if (ref.current) ref.current.style.transform = `scaleX(${run > 0 ? Math.min(1, window.scrollY / run) : 0})`;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);
  return <div ref={ref} className="progress" aria-hidden="true" />;
}

/** WhatsApp shortcut: after one screen of scrolling, away from the enquiry tool and footer. */
function FloatingPill({ locale }: { locale: Locale }) {
  const { pathname } = useRouter();
  const [past, setPast] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setNear(visible.size > 0);
    });
    document.querySelectorAll('[data-hide-float]').forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [pathname]);

  return (
    <a href={buildQuickWhatsappUrl(getPrimaryContact().id, locale)} target="_blank" rel="noopener noreferrer" className={`float ${past && !near ? '' : 'float-off'}`}>
      WhatsApp <i><ArrowRightIcon size={18} /></i>
    </a>
  );
}

export function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <>
      <a href="#main-content" className="skip-link">{getCopy(locale).skipToContent}</a>
      <ScrollProgress />
      <Header locale={locale} />
      <main id="main-content" tabIndex={-1} className="outline-none">{children}</main>
      <Footer locale={locale} />
      <FloatingPill locale={locale} />
    </>
  );
}
