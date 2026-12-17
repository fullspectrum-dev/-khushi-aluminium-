import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { normalizePathname, parseRoute, type ParsedRoute } from './routes.ts';
import { getPageMeta } from './seo.ts';

interface RouterContextValue {
  readonly pathname: string;
  readonly route: ParsedRoute;
  readonly navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  route: { kind: 'home', locale: 'hi' },
  navigate: () => {},
});

export function RouterProvider({
  initialPathname,
  children,
}: {
  initialPathname?: string;
  children: ReactNode;
}) {
  const [pathname, setPathname] = useState<string>(() => {
    if (initialPathname) return normalizePathname(initialPathname);
    if (typeof window !== 'undefined') return normalizePathname(window.location.pathname);
    return '/';
  });

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return;
    const [pathPart, hashPart] = to.split('#');
    const targetPath = pathPart ? normalizePathname(pathPart) : normalizePathname(window.location.pathname);
    const fullUrl = hashPart ? `${targetPath}#${hashPart}` : targetPath;
    if (fullUrl !== window.location.pathname + window.location.hash) {
      window.history.pushState(null, '', fullUrl);
    }
    setPathname(targetPath);

    if (hashPart) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(hashPart);
        if (el) {
          el.scrollIntoView({ behavior: 'auto' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const route = useMemo(() => parseRoute(pathname), [pathname]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = getPageMeta(pathname, window.location.origin);
    document.documentElement.lang = meta.htmlLang;
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', meta.canonicalUrl);
  }, [pathname]);

  const value = useMemo<RouterContextValue>(
    () => ({ pathname, route, navigate }),
    [pathname, route, navigate],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  return useContext(RouterContext);
}

export function handleClientLinkClick(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  navigate: (to: string) => void,
): void {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  if (/^(https?:|mailto:|tel:|\/\/)/i.test(href)) return;
  if (href.startsWith('#')) return;
  event.preventDefault();
  navigate(href);
}
