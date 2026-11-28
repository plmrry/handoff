import './globals.css';

export const metadata = {
  title: 'Victor · Workflow SDK',
};

export const viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0a',
};

const initializeHandoff = `
  const root = document.documentElement;

  if (location.pathname === '/guide' && location.hash === '#from-workflows') {
    history.replaceState(history.state, '', location.pathname + location.search);
    const navigationEntry = performance.getEntriesByType('navigation')[0];
    const wideDesktop = matchMedia('(width > 1448px) and (prefers-reduced-motion: no-preference)');

    if (navigationEntry?.type === 'navigate' && wideDesktop.matches) {
      root.dataset.fromWorkflows = '';
    }
  }

  let nativeStatus = 'Event unavailable';

  function updateStatus() {
    const output = document.getElementById('native');
    if (output) output.textContent = nativeStatus;
  }

  window.addEventListener('pagereveal', (event) => {
    nativeStatus = event.viewTransition ? 'Yes' : 'No';
    updateStatus();
  });

  document.addEventListener('DOMContentLoaded', updateStatus, { once: true });

  window.addEventListener('animationend', (event) => {
    if (event.animationName === 'arrive') delete root.dataset.fromWorkflows;
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) delete root.dataset.fromWorkflows;
  });
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeHandoff }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
