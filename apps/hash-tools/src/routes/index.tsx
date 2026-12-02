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
                eyebrow="100% client-side · no uploads · no tracking"
                title="Hashing, encryption & encoding tools that"
                highlight="never leave your browser"
                description="A privacy-first toolbox for developers and security-minded people. Generate hashes, verify files, encrypt data and more. All computed locally on your device."
                primary={{ label: "Browse tools", href: "/#tools" }}
                secondary={{ label: "How is it private?", href: "/#faq" }}
                stats={[
                    { value: String(tools.length), label: "tools" },
                    { value: "20+", label: "algorithms" },
                    { value: "0 bytes", label: "uploaded" },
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
                title="Why HashTools"
                description="Most online tools send your input to a server. These don't."
            >
                <FeatureGrid features={features} />
            </Section>
            <FaqSection items={faq} />
        </>
    );
}
