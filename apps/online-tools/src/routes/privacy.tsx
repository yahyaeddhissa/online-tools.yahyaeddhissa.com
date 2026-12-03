import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPolicyPage } from "@online-tools/ui";

export const Route = createFileRoute("/privacy")({
    head: () => ({
        meta: [
            { title: "Privacy Policy | OnlineTools" },
            { name: "description", content: "Privacy and data handling for OnlineTools." },
        ],
    }),
    component: PrivacyRoute,
});

function PrivacyRoute() {
    return <PrivacyPolicyPage />;
}
