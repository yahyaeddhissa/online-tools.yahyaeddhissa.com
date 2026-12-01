import { Disclosure, DisclosureContent, DisclosureProvider } from "@ariakit/react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "../types";

export function Accordion({ items }: { items: FaqItem[] }) {
    return (
        <div className="divide-y rounded-xl border bg-surface">
            {items.map((item, i) => (
                <DisclosureProvider key={item.question} defaultOpen={i === 0}>
                    <Disclosure className="group flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium hover:bg-muted/50">
                        {item.question}
                        <ChevronDown
                            className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-180"
                            aria-hidden
                        />
                    </Disclosure>
                    <DisclosureContent className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">
                        {item.answer}
                    </DisclosureContent>
                </DisclosureProvider>
            ))}
        </div>
    );
}
