import { Anybody, Hanken_Grotesk, Spline_Sans_Mono } from "next/font/google";

const anybody = Anybody({ variable: "--font-anybody", subsets: ["latin"], axes: ["wdth"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const splineMono = Spline_Sans_Mono({ variable: "--font-spline-mono", subsets: ["latin"], preload: false });

export const fontVariables = `${anybody.variable} ${hanken.variable} ${splineMono.variable}`;
