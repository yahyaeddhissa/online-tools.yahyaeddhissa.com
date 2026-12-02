import { createFileRoute } from "@tanstack/react-router";
import { FaqSection, FeatureGrid, Hero, Section, ToolExplorer } from "@online-tools/ui";
import { faq, features } from "~/site";
import { toolHref, tools } from "~/tools/registry";

export const Route = createFileRoute("/")({
    component: Home,
});

function Home() {
    return (
        <>
            <Hero
                eyebrow="100% client-side · no uploads · no watermarks"
                title="PDF tools that"
                highlight="never upload your files"
                description="Everyday PDF tasks, done privately. Your documents are processed on your own device, so nothing is ever sent to a server."
                primary={{ label: "Merge PDFs", href: "/tools/merge-pdf" }}
                secondary={{ label: "How is it private?", href: "/#faq" }}
                stats={[
                    { value: "0 bytes", label: "uploaded" },
                    { value: "No sign-up", label: "required" },
                    { value: "Offline", label: "ready" },
                ]}
            />
            <Section
                id="tools"
                title="All tools"
                description="Pick a tool to get started. Everything is free and works offline."
            >
                <ToolExplorer tools={tools} hrefFor={toolHref} />
            </Section>
            <Section
                id="why"
                title="Why PDFTools"
                description="Most online PDF tools upload your documents to a server. These don't."
            >
                <FeatureGrid features={features} />
            </Section>
            <FaqSection items={faq} />
        </>
    );
}
