import { SiteShell } from './components/layout/SiteShell.tsx';
import { RouterProvider, useRouter } from './lib/router-context.tsx';
import { AreasPage } from './pages/AreasPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { ServicePage } from './pages/ServicePage.tsx';
import { WorkPage } from './pages/WorkPage.tsx';

function RouteView() {
  const { route } = useRouter();

  return (
    <SiteShell locale={route.locale}>
      {route.kind === 'home' ? <HomePage locale={route.locale} /> : null}
      {route.kind === 'service' ? <ServicePage locale={route.locale} slug={route.slug} /> : null}
      {route.kind === 'work' ? <WorkPage locale={route.locale} /> : null}
      {route.kind === 'contact' ? <ContactPage locale={route.locale} /> : null}
      {route.kind === 'areas' ? <AreasPage locale={route.locale} /> : null}
      {route.kind === 'not-found' ? <NotFoundPage locale={route.locale} /> : null}
    </SiteShell>
  );
}

export default function App({ initialPathname }: { initialPathname?: string }) {
  return (
    <RouterProvider initialPathname={initialPathname}>
      <RouteView />
    </RouterProvider>
  );
}
