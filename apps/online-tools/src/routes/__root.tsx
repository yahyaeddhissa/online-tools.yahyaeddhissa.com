import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import {
    buttonStyles,
    LinkProvider,
    SiteFooter,
    SiteHeader,
    themeInitScript,
} from "@online-tools/ui";
import type { ReactNode } from "react";
import { AppLink } from "~/components/app-link";
import { brand, footerGroups, navLinks } from "~/site";
import appCss from "~/styles.css?url";

const title = "OnlineTools by Yahya Eddhissa";
const description =
    "Free, private browser tools for documents, spreadsheets, and developer workflows. No account required; your files stay on your device.";

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: "utf-8" },
            { name: "viewport", content: "width=device-width, initial-scale=1" },
            { title },
            { name: "description", content: description },
            { name: "theme-color", content: "#15803d" },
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
                        description="Free, browser-based toolsets created by Yahya Eddhissa."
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
            <p className="text-muted-foreground">That page or toolset does not exist.</p>
            <Link to="/" className={buttonStyles()}>
                Back to toolsets
            </Link>
        </div>
    );
}
