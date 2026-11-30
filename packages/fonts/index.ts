import { GeistMono } from "geist/font/mono";
import { GeistPixel } from "geist/font/pixel/variable";
import { GeistSans } from "geist/font/sans";
import { GeistSerifRegular } from "geist/font/serif/regular";

export { GeistMono, GeistPixel, GeistSans, GeistSerifRegular };

export const fontVariables = `${GeistSans.variable} ${GeistMono.variable} ${GeistPixel.variable} ${GeistSerifRegular.variable}`;
