import { createContext, useContext, type AnchorHTMLAttributes, type ComponentType } from "react";

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
};

const DefaultLink: ComponentType<LinkProps> = (props) => <a {...props} />;

const LinkContext = createContext<ComponentType<LinkProps>>(DefaultLink);

/** Lets each app plug its router's link component into shared UI. */
export const LinkProvider = LinkContext.Provider;

export function Link(props: LinkProps) {
    const Component = useContext(LinkContext);
    return <Component {...props} />;
}
