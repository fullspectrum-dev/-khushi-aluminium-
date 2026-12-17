import { useEffect, useState } from 'react';
import { getPrimaryContact, type Locale } from '../../content/business.ts';
import { getCopy } from '../../content/copy.ts';
import { buildTelHref } from '../../lib/phone.ts';
import { useRouter } from '../../lib/router-context.tsx';
import { buildQuickWhatsappUrl } from '../../lib/whatsapp.ts';
import { PhoneIcon, WhatsAppIcon } from '../ui/Icons.tsx';

/**
 * Always-reachable mobile bottom action bar (Call + WhatsApp).
 * Height is 48px (h-12) plus safe-area padding so header (48px) + bottom bar (48px)
 * stay within 15% of a 640px mobile viewport while giving 48px touch targets.
 * Automatically hides while the soft keyboard is open or the enquiry section is in view.
 */
export function MobileBottomBar({ locale }: { locale: Locale }) {
  const copy = getCopy(locale).mobileBar;
  const { pathname } = useRouter();
  const [enquiryVisible, setEnquiryVisible] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const primary = getPrimaryContact();

  useEffect(() => {
    const enquiryEl = document.getElementById('enquiry-section');
    if (!enquiryEl || typeof IntersectionObserver === 'undefined') {
      setEnquiryVisible(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setEnquiryVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.12 },
    );
    observer.observe(enquiryEl);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const isTextInput = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };

    const onFocusIn = (event: FocusEvent) => {
      if (isTextInput(event.target)) {
        const input = event.target as HTMLInputElement;
        if (input.type !== 'checkbox' && input.type !== 'radio') {
          setKeyboardOpen(true);
        }
      }
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        if (!isTextInput(document.activeElement)) {
          setKeyboardOpen(false);
        }
      }, 120);
    };

    const onViewportResize = () => {
      if (!window.visualViewport) return;
      const ratio = window.visualViewport.height / window.innerHeight;
      if (ratio < 0.78) {
        setKeyboardOpen(true);
      } else if (!isTextInput(document.activeElement)) {
        setKeyboardOpen(false);
      }
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    window.visualViewport?.addEventListener('resize', onViewportResize);

    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      window.visualViewport?.removeEventListener('resize', onViewportResize);
    };
  }, []);

  const hidden = enquiryVisible || keyboardOpen;

  return (
    <div
      aria-hidden={hidden}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-frame bg-frame pb-safe transition-transform duration-200 md:hidden ${
        hidden ? 'pointer-events-none translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="grid h-12 grid-cols-2 divide-x divide-wall/20">
        <a
          href={buildTelHref(primary.id)}
          tabIndex={hidden ? -1 : 0}
          className="inline-flex min-h-11 items-center flex h-full items-center justify-center gap-2 whitespace-nowrap bg-sign-red text-sm font-medium text-white no-underline active:bg-sign-red-hover"
        >
          <PhoneIcon size={17} />
          <span>{copy.call}</span>
        </a>
        <a
          href={buildQuickWhatsappUrl(primary.id, locale)}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={hidden ? -1 : 0}
          className="flex h-full items-center justify-center gap-2 whitespace-nowrap bg-wa text-sm font-medium text-white no-underline active:bg-wa-hover"
        >
          <WhatsAppIcon size={18} />
          <span>{copy.whatsapp}</span>
        </a>
      </div>
    </div>
  );
}
