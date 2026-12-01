"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";

export default function Hero() {
    const taglineRef = useRef<HTMLDivElement>(null);
    const nameBlockRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (typeof window === "undefined") return;
        if (!window.matchMedia("(pointer: fine)").matches) return;
        if (!taglineRef.current || !nameBlockRef.current) return;

        const tagX = gsap.quickTo(taglineRef.current, "x", { duration: 0.9, ease: "power3.out" });
        const tagY = gsap.quickTo(taglineRef.current, "y", { duration: 0.9, ease: "power3.out" });
        const nameX = gsap.quickTo(nameBlockRef.current, "x", { duration: 1.1, ease: "power3.out" });
        const nameY = gsap.quickTo(nameBlockRef.current, "y", { duration: 1.1, ease: "power3.out" });

        const onMouseMove = (e: MouseEvent) => {
            const nx = (e.clientX / window.innerWidth - 0.5) * 2;
            const ny = (e.clientY / window.innerHeight - 0.5) * 2;

            tagX(nx * 14);
            tagY(ny * 9);
            nameX(nx * 8);
            nameY(ny * 5);
        };

        const onMouseLeave = () => {
            tagX(0);
            tagY(0);
            nameX(0);
            nameY(0);
        };

        window.addEventListener("mousemove", onMouseMove, { passive: true });
        window.addEventListener("mouseleave", onMouseLeave);

        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseleave", onMouseLeave);
        };
    }, []);

    return (
        <section
            id="hero"
            className="relative min-h-screen w-full flex flex-col justify-between px-3 sm:px-4 md:px-6 pt-20 sm:pt-24 pb-6 sm:pb-2 overflow-hidden select-none"
        >
            <div />

            {/* Editorial Tagline: centered on mobile to match stacked name, left-aligned on desktop */}
            <div
                ref={taglineRef}
                className="relative z-10 pointer-events-auto mx-auto sm:mx-0 max-w-[21rem] sm:max-w-xl lg:max-w-2xl text-center sm:text-left px-3 sm:px-3 md:px-4 my-auto pb-4 sm:pb-6 will-change-transform"
            >
                <p className="font-neue-montreal text-[1.25rem] sm:text-xl md:text-2xl lg:text-[1.8rem] xl:text-[1.9rem] font-normal leading-[1.35] tracking-tight text-neutral-200">
                    <span className="font-apparel italic text-white font-normal">Full Stack Developer</span> for modern web apps{" "}
                    <br className="hidden sm:inline" />
                    and immersive digital experiences.
                </p>
            </div>

            {/* BOTTOM: Giant Name + Centered Social Links */}
            <div ref={nameBlockRef} className="relative z-10 pointer-events-auto w-full pb-0 mb-0 will-change-transform">
                <h1
                    style={{ fontSize: "clamp(4.5rem, 17.2vw, 23.5rem)" }}
                    className="w-full flex flex-col sm:flex-row items-center sm:items-baseline justify-center whitespace-nowrap leading-[0.9] sm:leading-[0.76] tracking-[-0.05em] text-white mx-auto gap-x-4 sm:gap-x-6 md:gap-x-8 lg:gap-x-10"
                >
                    <span className="font-sans font-normal tracking-[-0.05em]">
                        Aditya
                    </span>
                    <span className="font-apparel italic font-normal tracking-[-0.02em] text-white">
                        Sonkar
                    </span>
                </h1>

                {/* Social Links & Email below the name (Single edge-to-edge bar on mobile & desktop) */}
                <div className="w-full flex flex-row items-center justify-between pt-5 sm:pt-6 pb-1 sm:pb-4 px-3 sm:px-3 md:px-4 gap-3 text-[11px] sm:text-sm md:text-base font-sans tracking-wide text-neutral-400">
                    <div className="flex items-center shrink-0">
                        <Link
                            href="https://github.com/aditya-sonkar"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-neutral-300 hover:text-white transition-colors duration-200"
                        >
                            <span>GitHub</span>
                        </Link>
                        <span className="mx-1.5 sm:mx-2 text-neutral-500">/</span>
                        <Link
                            href="https://linkedin.com/in/sonkaraditya"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-neutral-300 hover:text-white transition-colors duration-200"
                        >
                            <span>LinkedIn</span>
                        </Link>
                    </div>

                    <a
                        href="mailto:adityasonkar1204@gmail.com"
                        className="text-neutral-300 hover:text-white transition-colors duration-200 truncate"
                    >
                        adityasonkar1204@gmail.com
                    </a>
                </div>
            </div>
        </section>
    );
}
