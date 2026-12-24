import { Inter, Noto_Naskh_Arabic } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const urdu = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urdu",
  display: "swap",
});

/** Class names for <html> that make both fonts available. Used by both root layouts (public site and admin). */
export const fontVariables = `${inter.variable} ${urdu.variable}`;
