import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { ContactContent } from "./ContactContent";

export const metadata: Metadata = pageMetadata({
    title: "Contact",
    description: "Contact Akshay Dongare, AI platform engineer in Raleigh, North Carolina. Available for full-time and contract roles in AI platform, LLM infrastructure or backend engineering, anywhere in the US.",
    path: "/contact",
});

export default function Page() {
    return <ContactContent />;
}
