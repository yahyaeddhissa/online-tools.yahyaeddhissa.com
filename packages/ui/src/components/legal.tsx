import type { ReactNode } from "react";
import { Container } from "./layout";

const repositoryUrl = "https://github.com/yahyaeddhissa/online-tools.yahyaeddhissa.com";
const issuesUrl = `${repositoryUrl}/issues`;
const vercelPrivacyUrl = "https://vercel.com/legal/privacy-policy";
const vercelAnalyticsUrl = "https://vercel.com/docs/analytics/privacy-policy";

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
    return (
        <Container className="py-12 sm:py-16">
            <article className="mx-auto grid max-w-4xl gap-8">
                <header className="grid gap-3 border-b border-white/5 pb-8">
                    <p className="text-sm font-medium text-primary">
                        Yahya Eddhissa / OnlineTools
                    </p>
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
                    <p className="text-sm text-muted-foreground">Last updated: December 3, 2026</p>
                </header>
                <div className="grid gap-8">{children}</div>
            </article>
        </Container>
    );
}

function LegalSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="grid gap-3">
            <h2 className="text-xl font-semibold">{title}</h2>
            <div className="grid gap-3 text-base leading-7 text-muted-foreground">{children}</div>
        </section>
    );
}

export function PrivacyPolicyPage() {
    return (
        <LegalPage title="Privacy Policy">
            <p className="text-base leading-7 text-muted-foreground">
                This policy covers OnlineTools and its toolsets, including ExcelTools, HashTools,
                and PDFTools, operated by Yahya Eddhissa. It explains what happens to information
                when you visit these sites and use their tools.
            </p>

            <LegalSection title="Files and tool inputs">
                <p>
                    The tools process selected files, pasted text, cryptographic inputs, and
                    generated results in your browser. The apps do not upload or store that content
                    on a server. Tool inputs and outputs are not sent to Vercel Analytics as custom
                    events.
                </p>
                <p>
                    Results stay in your browser unless you choose to download or copy them. Keep
                    your own backup of any original files you need.
                </p>
            </LegalSection>

            <LegalSection title="Vercel Web Analytics">
                <p>
                    Production deployments may use Vercel Web Analytics to understand aggregate site
                    traffic. When enabled, analytics can include page views, page URLs, referrers,
                    timestamps, approximate location, and browser, operating system, or device
                    information. Do not put confidential information in a page URL.
                </p>
                <p>
                    Vercel says Web Analytics does not use cookies. It derives a visitor identifier
                    from a request that expires after 24 hours and provides aggregated statistics
                    rather than cross-site visitor tracking. See Vercel's{" "}
                    <a
                        href={vercelAnalyticsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-foreground underline underline-offset-4"
                    >
                        Analytics privacy information
                    </a>
                    .
                </p>
            </LegalSection>

            <LegalSection title="Hosting and technical information">
                <p>
                    The sites are intended to be hosted on Vercel. When your browser requests a page
                    or asset, Vercel may process standard connection and request information, such
                    as an IP address, user agent, and request time, to deliver and secure the sites.
                    Vercel's handling of that information is described in its{" "}
                    <a
                        href={vercelPrivacyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-foreground underline underline-offset-4"
                    >
                        Privacy Policy
                    </a>
                    .
                </p>
            </LegalSection>

            <LegalSection title="Cookies and accounts">
                <p>
                    The tools do not require an account and do not use advertising trackers. Vercel
                    Web Analytics is cookieless according to Vercel's documentation. This policy
                    will be updated if the sites' data practices change.
                </p>
            </LegalSection>

            <LegalSection title="External links and changes">
                <p>
                    These sites may link to third-party services, including GitHub. Their privacy
                    practices are governed by their own policies. This policy may be updated as the
                    sites or their providers change; the date above shows the latest revision.
                </p>
            </LegalSection>

            <LegalSection title="Contact">
                <p>
                    For privacy questions, open an issue in the{" "}
                    <a
                        href={issuesUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-foreground underline underline-offset-4"
                    >
                        project repository
                    </a>
                    . Issues are public, so do not include private or sensitive information.
                </p>
            </LegalSection>
        </LegalPage>
    );
}

export function TermsOfUsePage() {
    return (
        <LegalPage title="Terms of Use">
            <p className="text-sm leading-7 text-muted-foreground">
                These terms apply to OnlineTools and its toolsets, including ExcelTools, HashTools,
                and PDFTools, operated by Yahya Eddhissa. By using a site or its tools, you agree to
                these terms.
            </p>

            <LegalSection title="Free tools">
                <p>
                    The tools are provided free of charge and without an account. Features may
                    change, become unavailable, or be discontinued. No particular level of
                    availability or support is promised.
                </p>
            </LegalSection>

            <LegalSection title="Your use and your files">
                <p>
                    Use the tools lawfully and only with files and information you are entitled to
                    process. The tools are designed to process inputs in your browser rather than
                    upload them. You are responsible for keeping backups of source files and for
                    checking any output before relying on it.
                </p>
            </LegalSection>

            <LegalSection title="No professional advice or guaranteed results">
                <p>
                    The tools are general-purpose software, not legal, financial, security, or
                    professional advice. Results may be incomplete or incorrect, and compatibility
                    can vary by file and browser. Verify important results independently.
                </p>
            </LegalSection>

            <LegalSection title="Availability and liability">
                <p>
                    The tools are provided "as is" and "as available," without promises that they
                    will be error-free or suitable for a particular purpose. To the extent permitted
                    by applicable law, Yahya Eddhissa is not responsible for indirect or
                    consequential loss arising from use of, or inability to use, the sites. Nothing
                    in these terms excludes liability that cannot legally be excluded.
                </p>
            </LegalSection>

            <LegalSection title="Source code">
                <p>
                    The source code is published in the{" "}
                    <a
                        href={repositoryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-foreground underline underline-offset-4"
                    >
                        project repository
                    </a>
                    . These terms cover use of the hosted tools, not rights to copy, modify, or
                    redistribute source code. Those rights depend on the license included with the
                    source code; if no license is provided, do not assume additional permission to
                    reuse it.
                </p>
            </LegalSection>

            <LegalSection title="Changes and contact">
                <p>
                    These terms may be updated as the services change. Continued use after an update
                    means you accept the revised terms. For questions, open an issue in the{" "}
                    <a
                        href={issuesUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-foreground underline underline-offset-4"
                    >
                        project repository
                    </a>
                    . Do not include private or sensitive information in a public issue.
                </p>
            </LegalSection>
        </LegalPage>
    );
}
