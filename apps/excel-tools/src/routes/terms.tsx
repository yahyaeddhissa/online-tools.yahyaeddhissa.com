import { createFileRoute } from "@tanstack/react-router";
import { TermsOfUsePage } from "@online-tools/ui";

export const Route = createFileRoute("/terms")({
    head: () => ({
        meta: [
            { title: "Terms of Use | ExcelTools" },
            { name: "description", content: "Terms of use for ExcelTools." },
        ],
    }),
    component: TermsRoute,
});

function TermsRoute() {
    return <TermsOfUsePage />;
}
