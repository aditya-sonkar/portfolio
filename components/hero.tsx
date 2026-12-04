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
            className="relative min-h-dvh w-full flex flex-col px-3 sm:px-4 md:px-6 pt-20 sm:pt-28 md:pt-32 pb-6 sm:pb-2 overflow-hidden select-none"
        >
            <div className="w-full max-w-[1770px] mx-auto flex-1 flex flex-col justify-between">
                {/* Editorial Tagline: top-left on desktop, vertically centered on mobile */}
                <div
                    ref={taglineRef}
                    className="relative z-10 pointer-events-auto mx-auto sm:mx-0 max-w-[21rem] sm:max-w-xl lg:max-w-2xl text-center sm:text-left px-3 sm:px-3 md:px-4 my-auto sm:my-0 pb-4 sm:pb-0 sm:pt-4 will-change-transform"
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
                        style={{ fontSize: "clamp(4.25rem, min(16.5vw, 17.5rem), 19rem)" }}
                        className="w-full px-3 sm:px-3 md:px-4 flex flex-col sm:flex-row items-center sm:items-baseline justify-center whitespace-nowrap leading-[0.9] sm:leading-[0.81] tracking-[-0.03em] text-white mx-auto gap-x-3 sm:gap-x-5 md:gap-x-7 lg:gap-x-8"
                    >
                        <span
                            style={{ fontFamily: "var(--font-suisse), sans-serif" }}
                            className="font-light tracking-[-0.04em]"
                        >
                            Aditya
                        </span>
                        <span className="font-apparel italic font-normal tracking-[-0.015em] text-white">
                            Sonkar
                        </span>
                    </h1>

                    {/* Centered Social Links & Email below the name */}
                    <div className="w-full flex flex-row items-center justify-center pt-5 sm:pt-6 pb-1 sm:pb-4 px-3 sm:px-3 md:px-4 text-[15px] font-sans uppercase tracking-wider text-white">
                        <Link
                            href="https://github.com/aditya-sonkar"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white hover:opacity-75 transition-opacity duration-200"
                        >
                            <span>GitHub</span>
                        </Link>
                        <span className="mx-2 sm:mx-2.5 text-neutral-500">/</span>
                        <Link
                            href="https://linkedin.com/in/sonkaraditya"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white hover:opacity-75 transition-opacity duration-200"
                        >
                            <span>LinkedIn</span>
                        </Link>
                        <span className="mx-2 sm:mx-2.5 text-neutral-500">/</span>
                        <a
                            href="mailto:adityasonkar1204@gmail.com"
                            className="text-white hover:opacity-75 transition-opacity duration-200"
                        >
                            Email
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
