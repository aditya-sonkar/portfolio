"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const aboutText =
    "I design and build full stack web applications that look and feel right, and I put the same obsession into the frontend interfaces and the backend code underneath. I am based in Mumbai.";

export default function About() {
    const sectionRef = useRef<HTMLElement>(null);
    const imageBoxRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);

    useGSAP(
        () => {
            if (!textRef.current || !sectionRef.current) return;

            // 0. Reveal portrait image once when scrolled into view
            if (imageRef.current && imageBoxRef.current) {
                gsap.fromTo(
                    imageRef.current,
                    {
                        clipPath: "inset(0% 100% 0% 0%)",
                        x: -100,
                        scale: 1.06,
                    },
                    {
                        clipPath: "inset(0% 0% 0% 0%)",
                        x: 0,
                        scale: 1,
                        duration: 0.75,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: imageBoxRef.current,
                            start: "top 78%",
                            once: true,
                        },
                    }
                );
            }

            // 1. Move text container smoothly up from below to the top mark
            gsap.fromTo(
                textRef.current,
                {
                    y: 70,
                },
                {
                    y: 0,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 80%",
                        end: "top 25%",
                        scrub: 1,
                    },
                }
            );

            // 2. Word-by-word opacity reveal (inherits adaptive theme text color cleanly)
            const words = textRef.current.querySelectorAll(".reveal-word");
            if (words.length > 0) {
                gsap.fromTo(
                    words,
                    {
                        opacity: 0.45,
                    },
                    {
                        opacity: 1,
                        stagger: 0.1,
                        ease: "none",
                        scrollTrigger: {
                            trigger: textRef.current,
                            start: "top 90%",
                            end: "center 65%",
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
            className="w-full min-h-screen text-[var(--page-fg-strong)] theme-text px-6 md:px-16 py-20 sm:py-28 md:py-36 lg:py-44 flex items-center justify-center relative z-10"
        >
            <div className="max-w-[1770px] w-full mx-auto flex flex-col lg:flex-row items-start gap-10 lg:gap-16 xl:gap-20">

                {/* 1. Left: Portrait Headshot Image */}
                <div ref={imageBoxRef} className="w-full sm:w-[380px] lg:w-[440px] xl:w-[480px] shrink-0">
                    <div className="w-full aspect-[4/5] overflow-hidden rounded-sm">
                        <div ref={imageRef} className="w-full h-full will-change-transform">
                            <Image
                                src="/images/aditya_img.jpg"
                                alt="Aditya Sonkar"
                                width={520}
                                height={650}
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 380px, 480px"
                                className="w-full h-full object-cover object-center"
                            />
                        </div>
                    </div>
                </div>

                {/* 2. Right: Editorial Typography */}
                <div className="flex-1 flex flex-col justify-start">
                    <p
                        ref={textRef}
                        className="font-neue-montreal text-[1.85rem] sm:text-[2.25rem] md:text-4xl lg:text-[2.85rem] xl:text-[3.35rem] font-normal leading-[1.22] tracking-tight selection:bg-white selection:text-black"
                    >
                        {aboutText.split(" ").map((word, idx) => (
                            <React.Fragment key={idx}>
                                <span className="reveal-word opacity-45">
                                    {word}
                                </span>{" "}
                            </React.Fragment>
                        ))}
                    </p>
                </div>

            </div>
        </section>
    );
}