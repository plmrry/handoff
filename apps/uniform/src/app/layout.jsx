import './globals.css';

export const metadata = {
  title: 'Uniform · Hexagon transitions',
};

export const viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0a',
};

const reportNativeTransition = `
  let nativeTransitionStatus = 'Event unavailable';
  addEventListener('pagereveal', (event) => {
    nativeTransitionStatus = event.viewTransition ? 'Yes' : 'No';
    document.querySelector('native-transition-status')?.update();
  });
  customElements.define('native-transition-status', class extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.update();
    }
    update() {
      this.shadowRoot.textContent = nativeTransitionStatus;
    }
  });
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: reportNativeTransition }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
