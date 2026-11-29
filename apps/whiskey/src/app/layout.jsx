import { GeistSerifRegular } from "geist/font/serif/regular";
import HandoffHead from "logo/handoff";
import "./globals.css";

export const metadata = {
  title: "Whiskey",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout({ children }) {
  return (
    <html
      className={`${GeistSerifRegular.variable} scroll-pbs-20 bg-black scheme-dark`}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <HandoffHead />
      </head>
      <body className="min-h-dvh bg-black font-serif text-white antialiased selection:bg-white selection:text-black [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-white">
        {children}
      </body>
    </html>
  );
}
