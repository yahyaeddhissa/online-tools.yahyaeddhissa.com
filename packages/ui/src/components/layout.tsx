import { Disclosure, DisclosureContent, DisclosureProvider } from "@ariakit/react";
import { ArrowRight, Lock, Menu, Search, ShieldCheck, X } from "lucide-react";
import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ComponentProps,
    type ComponentType,
    type ReactNode,
} from "react";
import { Link } from "../link";
import { cn } from "../lib/utils";
import type { FaqItem, Feature, FooterGroup, NavLink, ToolMeta } from "../types";
import { Accordion } from "./accordion";
import { Badge, Card } from "./card";
import { buttonStyles } from "./button";
import { Input } from "./form";
import { ThemeToggle } from "./theme";

export interface Brand {
    name: string;
    href: string;
    icon: ComponentType<{ className?: string }>;
}

export function Container({ className, ...props }: ComponentProps<"div">) {
    return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6", className)} {...props} />;
}

export function SiteHeader({ brand, links }: { brand: Brand; links: NavLink[] }) {
    const BrandIcon = brand.icon;
    return (
        <header className="sticky top-3 z-40 mt-3">
            <DisclosureProvider>
                <Container>
                    <div className="flex items-center justify-between gap-4 rounded-full border bg-background/80 py-2 pr-2 pl-2 shadow-sm backdrop-blur">
                        <Link href={brand.href} className="flex items-center gap-2 font-semibold">
                            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                                <BrandIcon className="size-4.5" />
                            </span>
                            {brand.name}
                        </Link>
                        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
                            {links.map((l) => (
                                <Link
                                    key={l.href}
                                    href={l.href}
                                    className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                >
                                    {l.label}
                                </Link>
                            ))}
                        </nav>
                        <div className="flex items-center gap-1">
                            <ThemeToggle className="rounded-full" />
                            <Disclosure
                                aria-label="Toggle navigation"
                                className="group inline-flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-muted md:hidden"
                            >
                                <Menu className="size-5 group-aria-expanded:hidden" aria-hidden />
                                <X
                                    className="hidden size-5 group-aria-expanded:block"
                                    aria-hidden
                                />
                            </Disclosure>
                        </div>
                    </div>
                    <DisclosureContent className="mt-2 grid gap-1 rounded-2xl border bg-background/95 p-2 shadow-sm backdrop-blur md:hidden">
                        {links.map((l) => (
                            <Link
                                key={l.href}
                                href={l.href}
                                className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted"
                            >
                                {l.label}
                            </Link>
                        ))}
                    </DisclosureContent>
                </Container>
            </DisclosureProvider>
        </header>
    );
}

function FooterWordmark({ text }: { text: string }) {
    const textRef = useRef<SVGTextElement>(null);
    const [width, setWidth] = useState(1000);

    useEffect(() => {
        let active = true;
        document.fonts.ready.then(() => {
            const measured = textRef.current?.getComputedTextLength();
            if (active && measured) setWidth(Math.ceil(measured));
        });
        return () => {
            active = false;
        };
    }, [text]);

    return (
        <svg
            aria-hidden
            viewBox={`0 0 ${width} 175`}
            className="block w-full text-foreground select-none"
        >
            <defs>
                <linearGradient id="footer-wordmark-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="currentColor" stopOpacity="0.2" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
            </defs>
            <text
                ref={textRef}
                x="0"
                y="200"
                fontSize="240"
                fontWeight="700"
                fill="url(#footer-wordmark-fill)"
                className="font-sans"
            >
                {text}
            </text>
        </svg>
    );
}

export function SiteFooter({
    brand,
    description,
    links,
    groups,
}: {
    brand: Brand;
    description: string;
    links: NavLink[];
    groups?: FooterGroup[];
}) {
    return (
        <footer className="mt-24">
            <Container>
                <div className=" border border-dashed bg-surface rounded-xl py-12 sm:px-12 flex flex-col">
                    <div className="flex border-b pb-12 border-white/5 flex-col sm:flex-row sm:items-start sm:justify-between">
                        <div className="grid gap-2">
                            <span className="flex items-center gap-2 sm:text-5xl font-semibold">
                                <brand.icon className="sm:size-14 text-primary" />
                                {brand.name}
                            </span>
                            <p className="text-base text-muted-foreground">{description}</p>
                            <div>
                                <p className="inline-flex items-center bg-white/4 border rounded-full pl-2 pr-3 py-1 gap-1.5 mt-8 text-xs text-muted-foreground">
                                    <Lock className="size-3.5" aria-hidden /> Nothing you process
                                    ever leaves your device
                                </p>
                            </div>
                        </div>
                        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                            {links.map((l) => (
                                <Link
                                    key={l.href}
                                    href={l.href}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    {l.label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                    {groups?.length ? (
                        <nav
                            aria-label="Sitemap"
                            className="grid gap-x-8 gap-y-8 pt-12 sm:grid-cols-2 lg:grid-cols-5"
                        >
                            {groups.map((group) => (
                                <section key={group.title} className="grid content-start gap-3">
                                    <h3 className="text-sm font-semibold">{group.title}</h3>
                                    <ul className="grid gap-2">
                                        {group.links.map((l) => (
                                            <li key={l.href}>
                                                <Link
                                                    href={l.href}
                                                    className="text-sm text-muted-foreground hover:text-foreground"
                                                >
                                                    {l.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            ))}
                        </nav>
                    ) : null}
                </div>
                <div className="py-8 sm:px-12 mb-4 flex items-end justify-between border-b border-white/5">
                    <div>
                        <p className="text-base text-slate-400">All rights reserved</p>
                        <p className="mt-2 text-2xl font-medium tracking-tight sm:text-2xl text-white">
                            Copyright &copy; {new Date().getFullYear()} Yahya Eddhissa
                        </p>
                    </div>
                    <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-base">
                        <Link
                            href="/privacy"
                            className="text-muted-foreground hover:text-foreground"
                        >
                            Privacy
                        </Link>
                        <Link
                            href="/terms"
                            className="text-muted-foreground hover:text-foreground"
                        >
                            Terms
                        </Link>
                        <Link
                            href="https://github.com/yahyaeddhissa/online-tools.yahyaeddhissa.com"
                            className="text-muted-foreground hover:text-foreground"
                        >
                            Source code
                        </Link>
                    </nav>
                </div>
                <FooterWordmark text={brand.name} />
            </Container>
        </footer>
    );
}

export function Hero({
    eyebrow,
    title,
    highlight,
    description,
    primary,
    secondary,
    stats,
}: {
    eyebrow?: ReactNode;
    title: string;
    highlight?: string;
    description: string;
    primary?: NavLink;
    secondary?: NavLink;
    stats?: { label: string; value: string }[];
}) {
    return (
        <section className="border-b">
            <Container className="grid justify-items-center gap-6 py-16 text-center sm:py-24">
                {eyebrow ? <Badge tone="primary">{eyebrow}</Badge> : null}
                <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                    {title} {highlight ? <span className="text-primary">{highlight}</span> : null}
                </h1>
                <p className="max-w-2xl text-lg text-balance text-muted-foreground">
                    {description}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                    {primary ? (
                        <Link href={primary.href} className={buttonStyles({ size: "lg" })}>
                            {primary.label}
                            <ArrowRight className="size-4" aria-hidden />
                        </Link>
                    ) : null}
                    {secondary ? (
                        <Link
                            href={secondary.href}
                            className={buttonStyles({ size: "lg", variant: "outline" })}
                        >
                            {secondary.label}
                        </Link>
                    ) : null}
                </div>
                {stats ? (
                    <dl className="mt-4 flex flex-wrap justify-center gap-x-10 gap-y-4">
                        {stats.map((s) => (
                            <div key={s.label} className="grid gap-0.5">
                                <dd className="text-2xl font-semibold">{s.value}</dd>
                                <dt className="text-sm text-muted-foreground">{s.label}</dt>
                            </div>
                        ))}
                    </dl>
                ) : null}
            </Container>
        </section>
    );
}

export function Section({
    id,
    title,
    description,
    children,
    className,
}: {
    id?: string;
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section id={id} className={cn("scroll-mt-20 pt-16 sm:pt-20", className)}>
            <Container>
                <div className="mb-8 grid gap-2">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
                    {description ? (
                        <p className="max-w-2xl text-muted-foreground">{description}</p>
                    ) : null}
                </div>
                {children}
            </Container>
        </section>
    );
}

export function FeatureGrid({ features }: { features: Feature[] }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ title, description, icon: Icon }) => (
                <Card key={title} className="grid content-start gap-3 p-5">
                    <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </Card>
            ))}
        </div>
    );
}

export function FaqSection({ items }: { items: FaqItem[] }) {
    return (
        <Section
            id="faq"
            title="Frequently asked questions"
            description="Quick answers about privacy and how the tools work."
        >
            <div className="max-w-3xl">
                <Accordion items={items} />
            </div>
        </Section>
    );
}

export function ToolCard({ tool, href }: { tool: ToolMeta; href: string }) {
    const Icon = tool.icon;
    return (
        <Link
            href={href}
            className="group grid content-start gap-3 rounded-xl border bg-surface p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
        >
            <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
                <Icon className="size-5" aria-hidden />
            </span>
            <span className="grid gap-1">
                <span className="font-semibold group-hover:text-primary">{tool.name}</span>
                <span className="text-sm text-muted-foreground">{tool.description}</span>
            </span>
        </Link>
    );
}

export function ToolExplorer({
    tools,
    hrefFor,
}: {
    tools: ToolMeta[];
    hrefFor: (tool: ToolMeta) => string;
}) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (e.key === "/" && target?.closest("input,textarea,[contenteditable]") === null) {
                e.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const categories = useMemo(() => ["All", ...new Set(tools.map((t) => t.category))], [tools]);
    const showControls = tools.length > 3;

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return tools.filter((t) => {
            if (category !== "All" && t.category !== category) return false;
            if (!q) return true;
            return [t.name, t.description, t.category, ...(t.keywords ?? [])].some((s) =>
                s.toLowerCase().includes(q),
            );
        });
    }, [tools, query, category]);

    return (
        <div className="grid gap-6">
            {showControls ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden
                        />
                        <Input
                            ref={searchRef}
                            type="search"
                            aria-label="Search tools"
                            placeholder="Search tools…  (press / to focus)"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <div
                        className="flex flex-wrap gap-1.5"
                        role="group"
                        aria-label="Filter by category"
                    >
                        {categories.map((c) => (
                            <button
                                key={c}
                                type="button"
                                aria-pressed={category === c}
                                onClick={() => setCategory(c)}
                                className="cursor-pointer rounded-full border px-3 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary"
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </div>
            ) : null}
            {filtered.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((tool) => (
                        <ToolCard key={tool.slug} tool={tool} href={hrefFor(tool)} />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-dashed py-12 text-center text-muted-foreground">
                    No tools match “{query}”.
                </p>
            )}
        </div>
    );
}

export function PrivacyBadge({
    children = "100% local — runs in your browser",
}: {
    children?: ReactNode;
}) {
    return (
        <Badge tone="success">
            <ShieldCheck className="size-3.5" aria-hidden />
            {children}
        </Badge>
    );
}

export function ToolPage({
    tool,
    homeHref,
    homeLabel,
    related,
    hrefFor,
    children,
}: {
    tool: ToolMeta;
    homeHref: string;
    homeLabel: string;
    related: ToolMeta[];
    hrefFor: (tool: ToolMeta) => string;
    children: ReactNode;
}) {
    const Icon = tool.icon;
    return (
        <Container className="grid gap-8 py-8 sm:py-10">
            <div className="grid gap-4">
                <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
                    <Link href={homeHref} className="hover:text-foreground">
                        {homeLabel}
                    </Link>
                    <span aria-hidden> / </span>
                    <span className="text-foreground">{tool.name}</span>
                </nav>
                <div className="flex items-start gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                        <Icon className="size-6" aria-hidden />
                    </span>
                    <div className="grid gap-2">
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            {tool.name}
                        </h1>
                        <p className="max-w-2xl text-muted-foreground">{tool.description}</p>
                        <div>
                            <PrivacyBadge />
                        </div>
                    </div>
                </div>
            </div>

            {children}

            {related.length > 0 ? (
                <section aria-labelledby="related-tools" className="grid gap-4 border-t pt-8">
                    <h2 id="related-tools" className="text-lg font-semibold">
                        More tools
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map((t) => (
                            <Link
                                key={t.slug}
                                href={hrefFor(t)}
                                className="flex items-center gap-3 rounded-lg border bg-surface p-3 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-primary-soft/50"
                            >
                                <t.icon className="size-4 text-primary" aria-hidden />
                                {t.name}
                            </Link>
                        ))}
                    </div>
                </section>
            ) : null}
        </Container>
    );
}
