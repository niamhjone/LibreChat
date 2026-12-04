import './polyfills/storage';
import './polyfills/regeneratorRuntime';
import { createRoot } from 'react-dom/client';
import { initializePendo } from './lib/pendo/agent';
import { initializeI18n } from './locales/i18n';
import App from './App';
import '@librechat/client/style.css';
import './style.css';
import './mobile.css';
import { ApiErrorBoundaryProvider } from './hooks/ApiErrorBoundaryContext';
import 'katex/dist/katex.min.css';
import 'katex/dist/contrib/copy-tex.js';

// FORK: Novus by Pendo build ID, bundled into this entry. `build:pendo-create` writes the module
// before each production build; a build without it initializes without an ID. See FORK.md.
const pendoBuild = import.meta.glob('./lib/pendo/build.js', { eager: true, import: 'buildId' });

// FORK: Novus by Pendo. Initialize once per page load, before anything renders; see FORK.md.
initializePendo(pendoBuild['./lib/pendo/build.js']);

const container = document.getElementById('root');
const root = createRoot(container);

async function bootstrap() {
  await initializeI18n();

  root.render(
    <ApiErrorBoundaryProvider>
      <App />
    </ApiErrorBoundaryProvider>,
  );
}

bootstrap().catch((error) => {
  console.error('[i18n] Failed to initialize before render', error);
  root.render(
    <ApiErrorBoundaryProvider>
      <App />
    </ApiErrorBoundaryProvider>,
  );
});
