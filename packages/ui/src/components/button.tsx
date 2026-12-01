import { Button as AkButton, type ButtonProps as AkButtonProps } from "@ariakit/react";
import { Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variants: Record<ButtonVariant, string> = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
    secondary: "bg-muted text-foreground hover:bg-muted/70",
    outline: "border border-input bg-surface text-foreground hover:bg-muted",
    ghost: "text-foreground hover:bg-muted",
    destructive: "bg-destructive text-primary-foreground hover:bg-destructive/90 shadow-sm",
};

const sizes: Record<ButtonSize, string> = {
    sm: "h-8 gap-1.5 px-3 text-sm",
    md: "h-10 gap-2 px-4 text-sm",
    lg: "h-12 gap-2 px-6 text-base",
    icon: "size-9 justify-center",
};

export function buttonStyles({
    variant = "primary",
    size = "md",
    className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
    return cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors select-none",
        "aria-disabled:pointer-events-none aria-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
    );
}

export interface ButtonProps extends AkButtonProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

/** Use `render={<Link ... />}` to style a link as a button. */
export function Button({
    variant,
    size,
    loading,
    disabled,
    className,
    children,
    ...props
}: ButtonProps) {
    return (
        <AkButton
            type="button"
            disabled={disabled || loading}
            className={buttonStyles({ variant, size, className })}
            {...props}
        >
            {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {children}
        </AkButton>
    );
}
