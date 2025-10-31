"use client";
import dynamic from "next/dynamic";

// SSR-safe Lottie component loader
export const Lottie = dynamic(() => import("lottie-react").then(m => m.default), { ssr: false });

export default Lottie;
