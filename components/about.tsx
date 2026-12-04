"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const bioText =
    "I design and build full stack web applications that look and feel right, and I put the same obsession into the frontend interfaces and the backend code underneath. I am based in Mumbai.";

function renderWordSpans(text: string) {
    return text.split(/(\s+)/).map((part, idx) => {
        if (!part) return null;
        if (/^\s+$/.test(part)) {
            return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        return (
            <span key={idx} className="reveal-word inline-block opacity-30">
                {part}
            </span>
        );
    });
}

export default function About() {
    const sectionRef = useRef<HTMLElement>(null);
    const textColRef = useRef<HTMLDivElement>(null);
    const imageBoxRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            if (!textColRef.current || !sectionRef.current) return;

            // 0. Reveal portrait image once when scrolled into view
            if (imageRef.current && imageBoxRef.current) {
                gsap.fromTo(
                    imageRef.current,
                    {
                        clipPath: "inset(0% 100% 0% 0%)",
                        x: -40,
                        scale: 1.04,
                    },
                    {
                        clipPath: "inset(0% 0% 0% 0%)",
                        x: 0,
                        scale: 1,
                        duration: 0.75,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: imageBoxRef.current,
                            start: "top 80%",
                            once: true,
                        },
                    }
                );
            }

            // 1. Subtle upward editorial glide
            gsap.fromTo(
                textColRef.current,
                { y: 70 },
                {
                    y: 0,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 82%",
                        end: "top 10%",
                        scrub: 1,
                    },
                }
            );

            // 2. Word-by-word opacity reveal
            const words = textColRef.current.querySelectorAll(".reveal-word");
            if (words.length > 0) {
                gsap.fromTo(
                    words,
                    {
                        opacity: 0.3,
                    },
                    {
                        opacity: 1,
                        stagger: 0.08,
                        ease: "none",
                        scrollTrigger: {
                            trigger: textColRef.current,
                            start: "top 88%",
                            end: "bottom 70%",
                            scrub: 1,
                        },
                    }
                );
            }
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            id="about"
            className="w-full text-[var(--page-fg-strong)] theme-text px-6 py-12 md:px-16 md:py-16 relative z-10 overflow-hidden"
        >
            <div className="max-w-[1770px] w-full mx-auto flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12 xl:gap-16">
                {/* Left: Portrait Image */}
                <div
                    ref={imageBoxRef}
                    className="w-full sm:w-[380px] lg:w-[440px] xl:w-[480px] shrink-0"
                >
                    <div className="w-full aspect-[4/5] overflow-hidden rounded-[2px]">
                        <div ref={imageRef} className="w-full h-full will-change-transform">
                            <Image
                                src="/images/aditya_img.jpg"
                                alt="Aditya Sonkar"
                                width={520}
                                height={650}
                                unoptimized
                                className="w-full h-full object-cover object-center"
                            />
                        </div>
                    </div>
                </div>

                {/* Right: Editorial Bio */}
                <div
                    ref={textColRef}
                    className="flex-1 flex flex-col justify-start selection:bg-white selection:text-black"
                >
                    <p className="font-neue-montreal text-[1.5rem] sm:text-2xl md:text-3xl lg:text-[2.5rem] xl:text-[3.05rem] font-normal leading-[1.2] tracking-[-0.02em] max-w-3xl">
                        {renderWordSpans(bioText)}
                    </p>
                </div>
            </div>
        </section>
    );
}
