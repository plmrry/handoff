import './globals.css';

export const metadata = {
  title: 'Whiskey',
};

export const viewport = {
  colorScheme: 'dark',
  themeColor: '#211a16',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
