import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPolicyPage } from "@online-tools/ui";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | ExcelTools" },
      { name: "description", content: "Privacy and data handling for ExcelTools." },
    ],
  }),
  component: PrivacyRoute,
});

function PrivacyRoute() {
  return <PrivacyPolicyPage />;
}
