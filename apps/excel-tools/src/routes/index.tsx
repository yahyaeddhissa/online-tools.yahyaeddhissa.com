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
                eyebrow="100% client-side · no uploads · no sign-up"
                title="Excel tools that"
                highlight="stay on your device"
                description="Convert, combine and reshape spreadsheets privately. Your workbooks are processed on your own device, so nothing is ever sent to a server."
                primary={{ label: "Excel to CSV", href: "/tools/excel-to-csv" }}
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
                title="Why ExcelTools"
                description="Most online spreadsheet tools upload your data to a server. These don't."
            >
                <FeatureGrid features={features} />
            </Section>
            <FaqSection items={faq} />
        </>
    );
}
