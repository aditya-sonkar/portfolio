"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Navbar from "@/components/navbar";
import Hero from "@/components/hero";
import About from "@/components/about";
const Projects = dynamic(() => import("@/components/projects"));
const Experience = dynamic(() => import("@/components/experience"));
const Services = dynamic(() => import("@/components/services"));
const Contact = dynamic(() => import("@/components/contact"));

const LiquidShader = dynamic(() => import("@/components/LiquidShader"), {
  ssr: false,
});

// Register GSAP plugins on client side
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function Home() {
  const mainRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const shaderLayerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!mainRef.current || !containerRef.current || !bgRef.current || !shaderLayerRef.current) return;

    // 1. Zoom in the liquid shader background smoothly as user scrolls
    gsap.to(bgRef.current, {
      scale: 1.18,
      ease: "none",
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });

    // 2. Fade liquid shader out smoothly into the page background as user scrolls into About
    gsap.to(shaderLayerRef.current, {
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: containerRef.current,
        start: "15% top",
        end: "48% top",
        scrub: true,
      },
    });

    // 3. Switch the entire site theme cleanly on scroll (zero React re-renders, GPU composited)
    const selectedWorkEl = document.getElementById("selected_work");
    if (selectedWorkEl && mainRef.current) {
      const setLightTheme = () => {
        if (mainRef.current) mainRef.current.dataset.theme = "light";
      };

      const setDarkTheme = () => {
        if (mainRef.current) mainRef.current.dataset.theme = "dark";
      };

      ScrollTrigger.create({
        trigger: selectedWorkEl,
        start: "top 62%",
        end: "bottom 45%",
        onEnter: setLightTheme,
        onEnterBack: setLightTheme,
        onLeave: setDarkTheme,
        onLeaveBack: setDarkTheme,
      });
    }
  }, { scope: mainRef });

  return (
    <main
      ref={mainRef}
      data-theme="dark"
      className="relative overflow-x-clip text-[var(--page-fg)] selection:bg-[#e6e7e0] selection:text-[#0F0F14]"
    >
      {/* Fixed GPU-composited Page Backdrop (crossfades cleanly via opacity, 0 stutter) */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none bg-[#0F0F14]">
        <div className="theme-backdrop-light absolute inset-0 bg-[#e6e7e0]" />
      </div>

      <Navbar />

      {/* Hero + About Sticky 100vh Liquid Shader Container */}
      <div ref={containerRef} className="relative z-10 w-full overflow-x-clip">
        {/* Sticky Full-Viewport Shader Background that dissolves cleanly into the backdrop */}
        <div
          ref={shaderLayerRef}
          className="absolute inset-0 pointer-events-none select-none z-0"
        >
          <div className="sticky top-0 w-full h-screen overflow-hidden">
            <div
              ref={bgRef}
              className="w-full h-full origin-center"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0) 100%)",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0) 100%)",
              }}
            >
              <LiquidShader imageSrc="/veil.webp" />
            </div>

            {/* Subtle top & left contrast shadow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(15,15,20,0.68) 0%, rgba(15,15,20,0.22) 15%, rgba(15,15,20,0) 36%), radial-gradient(ellipse at 18% 55%, rgba(15,15,20,0.30) 0%, rgba(15,15,20,0) 60%)",
              }}
            />
          </div>
        </div>

        {/* Foreground Content: Both Hero & About sit directly on top */}
        <div className="relative z-10">
          <Hero />
          <About />
        </div>
      </div>

      {/* Sections above fixed GPU backdrop */}
      <div className="relative z-10">
        <Projects />
        <Experience />
        <Services />
        <Contact />
      </div>
    </main>
  );
}
