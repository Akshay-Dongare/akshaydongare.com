"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { LANGCHAIN_ORG } from "@/lib/links";
import { PEPY_URL, PYPI_URL, type PackageStats } from "@/lib/downloads";

export function AboutContent({ stats }: { stats: PackageStats }) {
    return (
        <div
            className="masthead-glow w-full min-h-screen pt-32 pb-24"
            style={{ background: 'var(--spine-page)' }}
            data-theme="dark"
        >
            {/* One column for title, portrait and body; 20px body from lg holds the 740px measure near 80 characters. */}
            <div className="max-w-[820px] mx-auto px-6 md:px-10">

                <h1 className="enter text-display-xl text-fg-90 mb-16">
                    I work on the unglamorous half of AI
                </h1>

                <div
                    className="enter relative mb-16 mx-auto w-full max-w-[320px] aspect-[4/5] surface-corners overflow-hidden"
                    style={{ animationDelay: "100ms" }}
                >
                    {/* priority: the page's LCP element must not lazy-load. sizes is the box's 320px cap, not a
                        viewport fraction, so the srcset stops at 320px x DPR, not 1197px (AGENTS.md, Branding). */}
                    <Image
                        src="/Akshay_Headshot.jpg"
                        alt="Portrait of Akshay Dongare"
                        fill
                        priority
                        sizes="320px"
                        className="object-cover object-top"
                    />
                </div>

                <div
                    className="enter font-sans leading-relaxed text-body lg:text-[1.25rem] space-y-8 text-fg-70 text-justify hyphens-auto"
                    style={{ animationDelay: "80ms" }}
                >
                    <p>
                        I’m Akshay Dongare, an AI platform engineer in Raleigh, North Carolina. I work on LLM infrastructure: the gateways, provider routing, auth and concurrency that sit between an application and a model. I finished my Master’s in Computer Science at NC State in December 2026, and I’m available for full-time and contract roles: AI platform, LLM infrastructure, or the backend work underneath both, wherever in the country the team sits. I’m authorized to work in the US on F-1 OPT through January 2030.
                    </p>
                    <p>
                        I created <Link
                            href="https://github.com/langchain-ai/langchain-litellm"
                            className="link-in-text text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none"
                        >
                            langchain-litellm
                        </Link> and still lead its maintenance. It began as my own repository and now lives inside the <Link
                            href={LANGCHAIN_ORG}
                            className="link-in-text text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none"
                        >
                            langchain-ai
                        </Link> organization as LangChain’s official LiteLLM integration, with its own page in the LangChain docs and an entry in the Python API reference. One interface to 140+ model providers, plus router-backed load balancing, embeddings and OCR loading. {stats.floor.total && "Over "}<Link
                            href={PYPI_URL}
                            className="link-in-text text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none"
                        >
                            {stats.long}
                        </Link> downloads across {stats.releases} releases, and {stats.floor.monthly ? "over" : "around"} <Link
                            href={PEPY_URL}
                            className="link-in-text text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none"
                        >
                            {stats.monthlyLong}
                        </Link> every month. I also contribute upstream to <Link
                            href="https://github.com/langchain-ai/langchain/pulls?q=is%3Apr+author%3AAkshay-Dongare+"
                            className="link-in-text text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none"
                        >
                            LangChain
                        </Link>, <Link
                            href="https://github.com/langchain-ai/langchain-community/pulls?q=is%3Apr+author%3AAkshay-Dongare+"
                            className="link-in-text text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none"
                        >
                            langchain-community
                        </Link> and the <Link
                            href="https://github.com/langchain-ai/docs/pulls?q=is%3Apr+author%3AAkshay-Dongare+"
                            className="link-in-text text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none"
                        >
                            LangChain documentation
                        </Link>
                        .
                    </p>
                    <p>
                        Most recently I spent two months contracting on Airbnb’s AI platform. The team already used the package I maintain, which is how they found me. The work was their internal LLM client library, which 28 services use to reach a model. It could not safely call multiple providers in one process, because configuration lived in process-wide globals: a second setup silently overwrote the first, and concurrent calls were dispatched to each other’s endpoints. The documented workaround was to re-initialize before every single call.
                    </p>
                    <p>
                        I moved configuration out of shared globals into per-model registries resolved per request, which makes the concurrency guarantee structural rather than something a lock has to defend. Thirteen changes across ten repos, and because the public API never moved, not one consuming team had to change a line. The test suite grew from 17 tests to 144 alongside the work, and the documented code samples became the test bodies, so published text and executed text are now the same bytes and cannot drift apart. I also closed a set of credential-handling paths that were not in the original scope. The whole engagement took two calls; everything else was async.
                    </p>
                    <p>
                        Before that I was lead developer on a WhatsApp assistant answering blood donation questions for users in Kenya, built under the Global Alliance for Medical Innovation at Harvard University. Almost nobody phrases a medical question the way a clinical document answers it, so the pipeline rewrites a query before it searches. I worked on that retrieval path, added guardrails for personal data and prompt injection, and ran a red-team pass covering injection, data exposure and medical accuracy before the system went to closed beta. It won Best Presentation at the Spring 2025 showcase.
                    </p>
                    <p>
                        In the summer of 2025 I was applied AI engineer on Companion, the assistant the International Organization for Standardization builds for its own standards work. I joined during its 300+ user pilot, before the global launch that October. I designed and built new agent graph patterns that made it easier to maintain and scale, then benchmarked 13 web-search APIs on a weighted score built with stakeholders and put the winner, Linkup, into production, so that answers come from official ISO sources rather than the open web. When a standards expert flagged wrong answers, I traced them to their cause and fixed the prompts and retrieval. I also wrote the project’s first architecture documentation and started the refactor of the legacy codebase, which is the sort of thing nobody assigns you. All of it remote, from India and North Carolina.
                    </p>
                    <p>
                        Earlier work includes vision transformers for satellite imagery, real-time semantic segmentation for autonomous driving, signature-forgery detection, and squeezing object detectors small enough to run on edge hardware.
                    </p>
                    <p>
                        I build in the open. Infrastructure this many teams depend on should be inspectable, and the parts that fail in production are rarely the parts anyone demos.
                    </p>

                    <h2 className="text-display-m mb-6 mt-16 text-fg-90">Timeline</h2>

                    <div className="flex flex-col border-b border-line-8">
                        {[
                            { year: "2026", text: "AI platform engineering at Airbnb (contract). LLM client library concurrency, auth and release safety" },
                            { year: "Since 2025", text: "Creator and lead maintainer, langchain-litellm, now developed inside the langchain-ai organization" },
                            { year: "2025", text: "Applied AI engineer on Companion at the International Organization for Standardization, Geneva" },
                            { year: "2025", text: "Lead developer, Kenya Blood Donation Assistant, Global Alliance for Medical Innovation at Harvard University. Best Presentation, Spring 2025 showcase" },
                            { year: "2025", text: "Vision Transformer vs CNN benchmarks on EuroSAT and UC Merced satellite imagery" },
                            { year: "2024", text: "Local LLM infrastructure: Ollama and Code Llama coding-assistant pipeline" },
                            { year: "2023", text: "Real-time lane segmentation and traffic-sign detection (Faster R-CNN, FCN, ResNet50)" },
                            { year: "2022", text: "Signature-forgery detection with CycleGAN, YOLOv5 and VGG16 transfer learning" },
                            { year: "2022", text: "TinyML internship: pruning and INT8 quantization for edge inference" },
                        ].map((item, i) => (
                            <div key={i} className="flex flex-col md:flex-row border-t border-line-8 py-6 items-start md:items-baseline">
                                <div className="w-auto md:w-24 mb-1 md:mb-0 font-mono text-[0.8rem] text-fg-50">{item.year}</div>
                                <div className="flex-1 text-[1rem] text-fg-70">{item.text}</div>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}
