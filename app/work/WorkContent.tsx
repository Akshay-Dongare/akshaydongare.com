"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { PEPY_URL, PYPI_URL, type PackageStats } from "@/lib/downloads";
import { GAMI_AWARD_POST, GAMI_SITE, HARVARD_SITE, LINKEDIN_EXPERIENCE, LITELLM_REPO } from "@/lib/links";
import { OrgLogo, type Org } from "@/components/ui/OrgLogo";
import { landCardUnderPointer } from "@/lib/cardHandoff";
import { cardArrived, FLIGHT_NAME, useCardFlight } from "@/lib/cardFlight";
import { FEATURED, type FeaturedId } from "@/lib/work";
import { afterClientNavigation, focusWithoutScroll } from "@/lib/focus";

// affiliation names the organisation for cards whose title does not, so it is not left to the logo alone.
// id is the anchor a homepage card links to; those four come first, in FEATURED's order, which the homepage shares, so a
// click lands in the same column.
type Project = { title: string; desc: React.ReactNode; tags: string[]; link: string; logo?: Org; affiliation?: string; id?: FeaturedId };

// Links inside a description sit above the card's stretched title link, so both stay clickable.
const INLINE = "link-in-text relative z-10 text-fg-85 underline underline-offset-4 decoration-line-20 hover:text-fg-55 transition-colors cursor-none";

const buildFeatured = (stats: PackageStats): Record<FeaturedId, Omit<Project, "id">> => ({
    airbnb: {
        title: "Airbnb · AI Platform",
        logo: "airbnb",
        desc: "The team already used the package I maintain, which is how they found me. Their internal LLM client library, used by 28 services, could not safely call multiple providers in one process, because configuration lived in process-wide globals. I moved it to per-model registries resolved per request, giving a structural concurrency guarantee rather than a lock, and put an expiry-aware cache behind the auth path. Thirteen changes across ten repos, zero consumer migrations, and a test suite that went from 17 to 144. Two calls in two months; the rest was async.",
        tags: ["PYTHON", "LLM CLIENT LIBRARY", "CONCURRENCY", "CONTRACT"],
        link: LINKEDIN_EXPERIENCE
    },
    "langchain-litellm": {
        title: "langchain-litellm",
        logo: "langchain",
        desc: (
            <>
                Creator and lead maintainer of LangChain’s official LiteLLM integration. Started as my own repository; now developed and released inside the langchain-ai organization, with its own page in the LangChain docs and an entry in the Python API reference. One interface to 140+ providers, plus router-backed load balancing, embeddings and OCR loading.
                {" "}{stats.floor.total && "Over "}<Link href={PYPI_URL} className={INLINE}>{stats.long}</Link> downloads across {stats.releases} releases,
                and {stats.floor.monthly ? "over" : "around"} <Link href={PEPY_URL} className={INLINE}>{stats.monthlyLong}</Link> every month.
            </>
        ),
        tags: ["PYTHON", "PYPI", "CREATOR", "MAINTAINER"],
        link: LITELLM_REPO
    },
    iso: {
        title: "ISO · Companion",
        logo: "iso",
        desc: "Applied AI engineer on Companion, the assistant the International Organization for Standardization builds for its own standards work. I joined during its 300+ user pilot and built production features ahead of its global launch in October 2025. I designed and built new agent graph patterns that made it easier to maintain and scale, and benchmarked 13 web-search APIs on a weighted score built with stakeholders. The winner, Linkup, went into production so answers come from official ISO sources rather than the open web. I also traced wrong answers flagged by a standards expert back to their cause, started the refactor of the legacy codebase and wrote its first architecture documentation.",
        tags: ["LANGGRAPH", "AGENTS", "RETRIEVAL", "CONTRACT"],
        link: LINKEDIN_EXPERIENCE
    },
    harvard: {
        title: "Harvard University · Kenya Blood Donation Assistant",
        logo: "harvard",
        desc: (
            <>
                Lead developer on a WhatsApp assistant that answers blood donation questions for users in Kenya, built under
                the <Link href={GAMI_SITE} className={INLINE}>Global Alliance for Medical Innovation</Link> at <Link href={HARVARD_SITE} className={INLINE}>Harvard University</Link>.
                Most people do not phrase a medical question the way a clinical document answers it, so the pipeline rewrites a query before it searches. I worked on that retrieval path, added guardrails for personal data and prompt injection, and ran a red-team pass covering injection, data exposure and medical accuracy before the system went to closed beta.
                Won <Link href={GAMI_AWARD_POST} className={INLINE}>Best Presentation</Link> at the Spring 2025 showcase.
            </>
        ),
        tags: ["RAG", "GUARDRAILS", "WHATSAPP", "HEALTHCARE"],
        link: LINKEDIN_EXPERIENCE
    },
});

const OTHERS: Project[] = [
    {
        title: "Satellite Vision",
        logo: "ncstate",
        affiliation: "NC State University",
        desc: "Vision Transformers benchmarked head-to-head against CNNs on EuroSAT and UC Merced land-use imagery. Pure PyTorch, built to show where self-attention earns its cost on small-image remote sensing and where it does not.",
        tags: ["PYTORCH", "VIT", "CNN", "REMOTE SENSING"],
        link: "https://github.com/Akshay-Dongare/satellite-vision"
    },
    {
        title: "Ollama Local LLM",
        logo: "self",
        desc: "Running language models locally with Ollama. Custom modelfiles wired into the Python SDK and LlamaIndex for inference that never leaves the machine.",
        tags: ["OLLAMA", "LLAMA-INDEX", "LOCAL LLM"],
        link: "https://github.com/Akshay-Dongare/Ollama-Local-LLM"
    },
    {
        title: "Tech Mahindra · TinyML",
        logo: "techmahindra",
        desc: "Pruning and INT8 quantization on YOLOv5 for deployment to resource-constrained edge devices. Twelve times smaller, ten times faster on CPU, with detection accuracy held on COCO.",
        tags: ["TINYML", "QUANTIZATION", "YOLOV5", "EDGE"],
        link: "https://github.com/Akshay-Dongare/Model_Compression"
    },
    {
        title: "CookBook",
        logo: "ncstate",
        affiliation: "NC State University",
        desc: "Full-stack recipe discovery platform. FastAPI and MongoDB, React and TypeScript, Groq inference for nutrition filtering. CI-tested and coverage-tracked.",
        tags: ["FASTAPI", "REACT", "MONGODB", "GROQ"],
        link: "https://github.com/AMAPAD/CookBook"
    },
    {
        title: "Lane Segmentation + Sign Detection",
        logo: "self",
        desc: "Real-time semantic segmentation for lane detection layered with traffic-sign recognition on one video stream. Faster R-CNN and ResNet50 on GTSRB; FCN on a custom-labelled lane dataset.",
        tags: ["PYTORCH", "FASTER R-CNN", "FCN", "GTSRB"],
        link: "https://github.com/Akshay-Dongare/Lane-Segmentation-along-with-Traffic-Sign-Detection"
    },
    {
        title: "The Professional Filter",
        logo: "ncstate",
        affiliation: "NC State University",
        desc: "Work-vs-personal email classifier trained on the Enron corpus, with an LLM-augmented layer for the messy long tail.",
        tags: ["PYTHON", "NLP", "LLM"],
        link: "https://github.com/Akshay-Dongare/The-Professional-Filter"
    },
    {
        title: "WolfLease",
        logo: "ncstate",
        affiliation: "NC State University",
        desc: "Django and Streamlit sublease marketplace for student housing, with a multi-criteria search and a linting and coverage CI matrix.",
        tags: ["DJANGO", "STREAMLIT", "CI"],
        link: "https://github.com/AMAPAD/WolfLease"
    }
];

const buildProjects = (stats: PackageStats): Project[] => {
    const featured = buildFeatured(stats);
    return [...FEATURED.map((id) => ({ ...featured[id], id })), ...OTHERS];
};

// Three cards point at the same LinkedIn profile, since that work is closed source; naming the destination up front
// keeps a second visit to the same page from reading as a broken link. It matches the host, not a substring, so a
// path or another domain that merely contains "github.com" cannot take the label.
function destinationLabel(url: string) {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host === "github.com") return "GITHUB";
    if (host === "linkedin.com") return "LINKEDIN";
    return "OPEN";
}

// A card reached from the homepage arrives by client navigation, which never sets :target, so the hash is mirrored
// into data-landed for the landed: variant. Next moves the URL with pushState, which fires neither hashchange nor
// popstate; the Navigation API's currententrychange does, so where it exists a hash-only navigation, such as the
// Navbar's Work link from /work#id, moves the state too.
function subscribeHash(onChange: () => void) {
    const nav = "navigation" in window ? (window.navigation as EventTarget) : null;
    window.addEventListener("hashchange", onChange);
    window.addEventListener("popstate", onChange);
    nav?.addEventListener("currententrychange", onChange);
    return () => {
        window.removeEventListener("hashchange", onChange);
        window.removeEventListener("popstate", onChange);
        nav?.removeEventListener("currententrychange", onChange);
    };
}
// The fragment as :target reads it: percent-decoded, or as written when that fails.
function readHash() {
    const raw = location.hash.slice(1);
    try { return decodeURIComponent(raw); } catch { return raw; }
}
const serverHash = () => "";
// The server has no hash, so hydration starts from none and catches up; until it does, :target stands in.
const noSubscription = () => () => {};
const onClient = () => true;
const onServer = () => false;

export function WorkContent({ stats }: { stats: PackageStats }) {
    const ALL_PROJECTS = buildProjects(stats);
    const hash = useSyncExternalStore(subscribeHash, readHash, serverHash);
    const hashSynced = useSyncExternalStore(noSubscription, onClient, onServer);
    const flight = useCardFlight();
    // Taken once, at mount: the flight ends before the card's entrance would, and adding the class then would start it.
    const [restingId] = useState(flight?.id);
    // The handoff scroll comes first, so a card in flight lands where it rests and nothing moves after it arrives.
    // After a client navigation focus goes to the landed card's title link, so a keyboard reader continues from that card.
    useEffect(() => {
        landCardUnderPointer();
        const id = readHash();
        if (id && afterClientNavigation()) focusWithoutScroll(document.getElementById(id)?.querySelector<HTMLElement>("h2 a") ?? null);
        cardArrived(FEATURED.find((f) => f === id));
    }, []);
    return (
        <div
            data-hash-synced={hashSynced ? "" : undefined}
            className="masthead-glow w-full min-h-screen pt-32 pb-24"
            style={{ background: 'var(--spine-page)' }}
            data-theme="dark"
        >
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-20">

                <h1 className="enter text-display-xl text-fg-90 mb-4">
                    Work
                </h1>

                <p
                    className="enter text-body text-fg-55 max-w-[600px] mb-20"
                    style={{ animationDelay: "50ms" }}
                >
                    I mostly work on LLM infrastructure. Older projects are further down.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {ALL_PROJECTS.map((proj, i) => (
                        <div
                            key={proj.title}
                            // The card in flight is already at rest when the browser takes the new snapshot.
                            className={proj.id && proj.id === restingId ? undefined : "enter [--enter-y:30px] [--enter-ms:300ms]"}
                            style={{ animationDelay: `${80 + i * 30}ms` }}
                        >
                            {/* The title link stretches over the card through its ::after, so the card stays one target while
                                the description can hold links of its own; an <a> inside an <a> is invalid HTML. */}
                            <div
                                id={proj.id}
                                data-landed={proj.id && hash === proj.id ? "" : undefined}
                                style={flight && flight.id === proj.id ? { viewTransitionName: FLIGHT_NAME } : undefined}
                                className="group relative flex flex-col h-full scroll-mt-4 border border-[var(--work-card-edge)] surface-corners p-6 md:p-8 cursor-none bg-[var(--work-card)] shadow-[var(--work-card-shadow)] hover:bg-[var(--work-card-hover-bg)] hover:border-[var(--work-card-hover-edge)] hover:shadow-none landed:animate-[landed-card_2s_cubic-bezier(0,0,0.5,1)] transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0,0,0.5,1)]"
                            >
                                {/* A row of its own, since Tech Mahindra's 4:1 lockup breaks titles inline. 40px holds
                                    the tallest mark, Harvard's shield, and the destination sits at its far end. */}
                                <div className="flex h-10 items-center justify-between gap-4 mb-5">
                                    {proj.logo && <OrgLogo org={proj.logo} alt={proj.affiliation} />}
                                    <span aria-hidden="true" className="hidden lg:inline-flex shrink-0 whitespace-nowrap items-baseline gap-2 font-mono text-fg-60 lg:opacity-0 lg:-translate-x-4 lg:group-hover:translate-x-0 lg:group-hover:opacity-100 lg:group-landed:animate-[landed-label_2s_cubic-bezier(0,0,0.5,1)] lg:group-has-[h2_a:focus-visible]:translate-x-0 lg:group-has-[h2_a:focus-visible]:opacity-100 transition-[opacity,translate] duration-300">
                                        <span className="text-label text-fg-60">{destinationLabel(proj.link)}</span>
                                        <span className="text-xl">[ → ]</span>
                                    </span>
                                </div>
                                {/* The separator binds to the word before it, so a wrapped title never opens a line with it. */}
                                <h2 className="text-display-m tracking-tight text-fg-90 mb-6">
                                    <Link
                                        href={proj.link}
                                        aria-label={`${proj.title}${proj.affiliation ? `, ${proj.affiliation}` : ""}, on ${destinationLabel(proj.link).toLowerCase()}`}
                                        className="cursor-none outline-none after:absolute after:inset-0 after:surface-corners focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-current"
                                    >
                                        {proj.title.replaceAll(" · ", "\u00a0· ")}
                                    </Link>
                                </h2>

                                <p className="text-body text-fg-55 mb-10">
                                    {proj.desc}
                                </p>

                                <div className="flex flex-wrap gap-3 mt-auto">
                                    {proj.tags.map(tag => (
                                        <span key={tag} className="text-label text-fg-60 bg-line-5 px-3 py-1.5 rounded-full">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}
