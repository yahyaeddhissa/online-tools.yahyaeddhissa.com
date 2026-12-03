import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import {
    buttonStyles,
    LinkProvider,
    SiteFooter,
    SiteHeader,
    themeInitScript,
    type FooterGroup,
} from "@online-tools/ui";
import type { ReactNode } from "react";
import { AppLink } from "~/components/app-link";
import { brand, navLinks } from "~/site";
import appCss from "~/styles.css?url";
import { toolHref, tools } from "~/tools/registry";

const footerGroups: FooterGroup[] = [...new Set(tools.map((t) => t.category))].map((category) => ({
    title: category,
    links: tools
        .filter((t) => t.category === category)
        .map((t) => ({ label: t.name, href: toolHref(t) })),
}));

const title = "ExcelTools — private online Excel tools that run in your browser";
const description =
    "Free online Excel tools to convert workbooks to CSV and JSON, turn CSV into Excel, and merge spreadsheets. Everything runs locally in your browser, so your data is never uploaded.";

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: "utf-8" },
            { name: "viewport", content: "width=device-width, initial-scale=1" },
            { title },
            { name: "description", content: description },
            { name: "theme-color", content: "#16a34a" },
            { property: "og:title", content: title },
            { property: "og:description", content: description },
            { property: "og:type", content: "website" },
        ],
        links: [{ rel: "stylesheet", href: appCss }],
    }),
    component: RootComponent,
    notFoundComponent: NotFound,
});

function RootComponent() {
    return (
        <RootDocument>
            <LinkProvider value={AppLink}>
                <div className="flex min-h-dvh flex-col">
                    <SiteHeader brand={brand} links={navLinks} />
                    <main className="flex-1">
                        <Outlet />
                    </main>
                    <SiteFooter
                        brand={brand}
                        description="Private Excel tools that run entirely in your browser."
                        links={navLinks}
                        groups={footerGroups}
                    />
                </div>
            </LinkProvider>
        </RootDocument>
    );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
                <HeadContent />
            </head>
            <body>
                {children}
                <Scripts />
            </body>
        </html>
    );
}

function NotFound() {
    return (
        <div className="mx-auto grid max-w-md justify-items-center gap-4 px-4 py-24 text-center">
            <h1 className="text-3xl font-bold">Page not found</h1>
            <p className="text-muted-foreground">That page or tool doesn’t exist.</p>
            <Link to="/" className={buttonStyles()}>
                Back to all tools
            </Link>
        </div>
    );
}
