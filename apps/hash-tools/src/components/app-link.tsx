import { Link as RouterLink } from "@tanstack/react-router";
import type { ComponentType } from "react";
import type { LinkProps } from "@online-tools/ui";

/** Bridges shared UI links to the router; supports "/path#hash". */
export const AppLink: ComponentType<LinkProps> = ({ href, children, ...props }) => {
    if (/^(https?:|mailto:)/.test(href)) {
        return (
            <a href={href} {...props}>
                {children}
            </a>
        );
    }
    const [path = "", hash] = href.split("#");
    return (
        <RouterLink to={(path || "/") as "/"} hash={hash} {...(props as object)}>
            {children}
        </RouterLink>
    );
};
