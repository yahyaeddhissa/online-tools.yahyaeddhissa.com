import { createFileRoute, notFound } from "@tanstack/react-router";
import { ToolPage } from "@online-tools/ui";
import { Suspense } from "react";
import { getTool, relatedTools, toolHref } from "~/tools/registry";

export const Route = createFileRoute("/tools/$slug")({
    loader: ({ params }) => {
        const tool = getTool(params.slug);
        if (!tool) throw notFound();
        return { name: tool.name, description: tool.description };
    },
    head: ({ loaderData }) => ({
        meta: loaderData
            ? [
                  { title: `${loaderData.name} — HashTools` },
                  {
                      name: "description",
                      content: `${loaderData.description} Runs locally in your browser.`,
                  },
                  { property: "og:title", content: `${loaderData.name} — HashTools` },
                  { property: "og:description", content: loaderData.description },
              ]
            : [],
    }),
    component: ToolRoute,
});

function ToolRoute() {
    const { slug } = Route.useParams();
    const tool = getTool(slug)!;
    const Component = tool.component;
    return (
        <ToolPage
            tool={tool}
            homeHref="/"
            homeLabel="All tools"
            related={relatedTools(slug)}
            hrefFor={toolHref}
        >
            <Suspense
                fallback={
                    <div
                        className="h-64 animate-pulse rounded-xl bg-muted"
                        aria-label="Loading tool"
                    />
                }
            >
                <Component />
            </Suspense>
        </ToolPage>
    );
}
