import { lazy, Suspense, useEffect, useState } from 'react';
import Site from './site/Site.jsx';
import Curriculo from './site/Curriculo.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const Blog = lazy(() => import('./blog/Blog.jsx'));

const isBlog = /^(\/en)?\/blog(\/|$)/.test(window.location.pathname);

function routeFromHash() {
  const { hash } = window.location;
  if (hash === '#cv') return 'cv';
  if (hash === '#admin') return 'admin';
  return 'site';
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash);

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (isBlog) {
    return (
      <Suspense fallback={null}>
        <Blog path={window.location.pathname} />
      </Suspense>
    );
  }

  if (route === 'cv') {
    return <Curriculo />;
  }

  if (route === 'admin') {
    return (
      <ErrorBoundary
        fallback={
          <div className="admin-loading mono">
            $ status: o painel quebrou ao renderizar. Recarregue a página — seu rascunho está salvo.
          </div>
        }
      >
        <Suspense fallback={<div className="admin-loading mono">carregando painel…</div>}>
          <AdminApp />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return <Site />;
}
