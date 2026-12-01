import http from 'node:http';

function renderPage(isGuide, port) {
  const sourceUrl = 'http://127.0.0.1:' + port + '/';
  const guideUrl = 'http://localhost:' + port + '/guide';
  const title = isGuide ? 'Workflow SDK' : 'Vercel Workflows';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · Transition demo</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; color: #171717; font: 16px/1.5 system-ui, sans-serif; container-type: inline-size; }
    header { border-bottom: 1px solid #ddd; }
    nav { display: flex; align-items: center; gap: 12px; height: 64px; margin: auto; padding: 0 24px; }
    nav.guide { max-width: 1448px; }
    svg { display: block; flex: none; }
    main { max-width: 760px; margin: 3rem auto; padding: 0 24px; }
    li { margin-block: 0.75rem; }
    @media (prefers-reduced-motion: no-preference) {
      @view-transition { navigation: auto; }
      :root { view-transition-name: none; }
      nav svg { view-transition-name: vercel-triangle; }
      ::view-transition-group(vercel-triangle) { animation-duration: 320ms; }
    }
    @media (width > 1448px) and (prefers-reduced-motion: no-preference) {
      html[data-from-workflows] .guide svg { animation: arrive 320ms ease-out both; }
      @keyframes arrive {
        from { transform: translateX(min(0px, calc(724px - 50cqw))); }
        to { transform: translateX(0); }
      }
    }
  </style>
  <script>
    const root = document.documentElement;
    if (location.pathname === '/guide' && location.hash === '#from-workflows') {
      history.replaceState(history.state, '', location.pathname + location.search);
      const entry = performance.getEntriesByType('navigation')[0];
      if (entry?.type === 'navigate' && matchMedia('(width > 1448px) and (prefers-reduced-motion: no-preference)').matches) {
        root.dataset.fromWorkflows = '';
      }
    }
    addEventListener('pagereveal', (event) => {
      const output = document.getElementById('native');
      if (output) output.textContent = event.viewTransition ? 'Yes' : 'No';
    });
    addEventListener('animationend', (event) => {
      if (event.animationName === 'arrive') delete root.dataset.fromWorkflows;
    });
    addEventListener('pageshow', (event) => {
      if (event.persisted) delete root.dataset.fromWorkflows;
    });
  </script>
</head>
<body>
  <header>
    <nav class="${isGuide ? 'guide' : 'source'}">
      <svg width="21" height="18" viewBox="0 0 115 100" aria-hidden="true"><path fill="currentColor" d="M57.5 0 115 100H0z"/></svg>
      ${title}
    </nav>
  </header>
  <main>
    <h1>${isGuide ? 'Destination header' : 'Compare the triangle transitions'}</h1>
    ${isGuide ? `
    <p>Did the browser supply a native view transition? <span id="native">Event unavailable</span></p>
    <a href="${sourceUrl}">Return to the source</a>` : `
    <p>Use a window wider than 1448 CSS pixels to see the triangle move.</p>
    <ul>
      <li><a id="handoff" href="${guideUrl}">Cross-site navigation with the triangle animation</a></li>
      <li><a href="${guideUrl}">Cross-site navigation with only the native CSS opt-in</a></li>
      <li><a href="/guide">Same-origin navigation with the native CSS opt-in</a></li>
    </ul>
    <script>
      const link = document.getElementById('handoff');
      link.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!matchMedia('(width > 1448px) and (prefers-reduced-motion: no-preference)').matches) return;
        event.preventDefault();
        location.assign(link.href + '#from-workflows');
      });
    </script>`}
  </main>
</body>
</html>`;
}

const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (pathname !== '/' && pathname !== '/guide') {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(renderPage(pathname === '/guide', server.address().port));
});

server.listen(0, '127.0.0.1', () => {
  console.log('Open http://127.0.0.1:' + server.address().port + '/');
});
