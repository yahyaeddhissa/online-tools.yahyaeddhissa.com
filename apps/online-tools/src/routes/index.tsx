import { createFileRoute } from "@tanstack/react-router";
import {
    ArrowDown,
    ArrowUpRight,
    Check,
    Download,
    FileText,
    Monitor,
    ShieldCheck,
} from "lucide-react";
import { Container, Link, PrivacyBadge, buttonStyles } from "@online-tools/ui";
import { ToolsetCard } from "~/components/toolset-card";
import { toolsets } from "~/site";

export const Route = createFileRoute("/")({
    component: Home,
});

const workflowSteps = [
    { label: "Choose", detail: "Your file", icon: FileText },
    { label: "Process", detail: "On device", icon: Monitor },
    { label: "Save", detail: "Your result", icon: Download },
];

function Home() {
    return (
        <>
            <section className="border-b">
                <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                    <div className="grid content-center justify-items-start gap-6 animate-fade-in">
                        <p className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                            <span className="size-2 rounded-full bg-primary" aria-hidden />
                            An independent project by Yahya Eddhissa
                        </p>
                        <h1 className="max-w-2xl text-5xl leading-[1.04] font-bold text-balance sm:text-6xl">
                            Online Tools
                            <span className="block text-primary">for everyday work.</span>
                        </h1>
                        <p className="max-w-xl text-lg leading-7 text-muted-foreground">
                            Free, no-account tools for documents, spreadsheets, and developer
                            workflows. Your files stay in your browser, not on a server.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Link href="/#toolsets" className={buttonStyles({ size: "lg" })}>
                                Browse toolsets
                                <ArrowDown className="size-4" aria-hidden />
                            </Link>
                            <Link
                                href="https://yahyaeddhissa.com"
                                className={buttonStyles({ size: "lg", variant: "outline" })}
                            >
                                About Yahya
                                <ArrowUpRight className="size-4" aria-hidden />
                            </Link>
                        </div>
                        <dl className="grid w-full max-w-lg grid-cols-3 gap-4 border-t pt-5">
                            <div className="grid content-start gap-1">
                                <dt className="text-xs text-muted-foreground">Access</dt>
                                <dd className="text-sm font-semibold">No account</dd>
                            </div>
                            <div className="grid content-start gap-1">
                                <dt className="text-xs text-muted-foreground">Processing</dt>
                                <dd className="text-sm font-semibold">On your device</dd>
                            </div>
                            <div className="grid content-start gap-1">
                                <dt className="text-xs text-muted-foreground">Price</dt>
                                <dd className="text-sm font-semibold">Free</dd>
                            </div>
                        </dl>
                    </div>

                    <aside
                        aria-label="How local processing works"
                        className="mx-auto w-full max-w-xl border border-border bg-surface p-5 shadow-sm sm:p-7"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                            <p className="font-mono text-xs text-muted-foreground">
                                LOCAL WORKFLOW / 001
                            </p>
                            <PrivacyBadge>Runs in your browser</PrivacyBadge>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-8">
                            {workflowSteps.map(({ label, detail, icon: Icon }, index) => (
                                <div
                                    key={label}
                                    className="relative grid justify-items-center gap-3"
                                >
                                    {index < workflowSteps.length - 1 ? (
                                        <span
                                            aria-hidden
                                            className="absolute top-6 left-[62%] h-px w-[76%] border-t border-dashed border-input"
                                        />
                                    ) : null}
                                    <span className="relative grid size-12 place-items-center rounded-lg border bg-background text-foreground">
                                        <Icon className="size-5" aria-hidden />
                                    </span>
                                    <span className="grid justify-items-center gap-0.5 text-center">
                                        <span className="text-sm font-semibold">{label}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {detail}
                                        </span>
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center gap-2 border-t pt-4 text-sm text-muted-foreground">
                            <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
                            <span>Your files are not uploaded by these tools.</span>
                        </div>
                    </aside>
                </Container>
            </section>

            <section id="toolsets" className="scroll-mt-20 py-14 sm:py-18">
                <Container>
                    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                        <div className="grid gap-2">
                            <p className="font-mono text-xs text-muted-foreground">
                                THE COLLECTION
                            </p>
                            <h2 className="text-3xl font-semibold sm:text-4xl">Choose a toolset</h2>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {String(toolsets.length).padStart(2, "0")} collections and growing
                        </p>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {toolsets.map((toolset, index) => (
                            <ToolsetCard
                                key={toolset.slug}
                                toolset={toolset}
                                animationDelay={`${index * 70}ms`}
                            />
                        ))}
                    </div>
                </Container>
            </section>

            <section id="approach" className="scroll-mt-20 border-y bg-surface">
                <Container className="grid gap-8 py-12 md:grid-cols-[0.8fr_1.2fr] md:items-start">
                    <div className="grid content-start gap-3">
                        <p className="font-mono text-xs text-muted-foreground">
                            BUILT AROUND PRIVACY
                        </p>
                        <h2 className="max-w-sm text-2xl font-semibold sm:text-3xl">
                            Useful tools, without the account wall.
                        </h2>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-3">
                        <div className="grid content-start gap-2 border-t pt-4">
                            <Check className="size-4 text-success" aria-hidden />
                            <h3 className="font-semibold">No sign-up</h3>
                            <p className="text-sm leading-6 text-muted-foreground">
                                Open a tool and get to work. No profile required.
                            </p>
                        </div>
                        <div className="grid content-start gap-2 border-t pt-4">
                            <Check className="size-4 text-success" aria-hidden />
                            <h3 className="font-semibold">Local processing</h3>
                            <p className="text-sm leading-6 text-muted-foreground">
                                Tool inputs stay in your browser instead of being uploaded.
                            </p>
                        </div>
                        <div className="grid content-start gap-2 border-t pt-4">
                            <Check className="size-4 text-success" aria-hidden />
                            <h3 className="font-semibold">Free to use</h3>
                            <p className="text-sm leading-6 text-muted-foreground">
                                No subscription, paywall, or daily quota.
                            </p>
                        </div>
                    </div>
                </Container>
            </section>

            <section id="about" className="scroll-mt-20 py-12 sm:py-16">
                <Container className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div className="grid max-w-2xl gap-3">
                        <p className="font-mono text-xs text-muted-foreground">
                            MADE INDEPENDENTLY
                        </p>
                        <h2 className="text-2xl font-semibold sm:text-3xl">
                            Created by Yahya Eddhissa
                        </h2>
                        <p className="leading-7 text-muted-foreground">
                            A growing collection of small, practical tools built for the open web.
                        </p>
                    </div>
                    <Link
                        href="https://yahyaeddhissa.com"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                    >
                        Visit my personal website
                        <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                </Container>
            </section>
        </>
    );
}
