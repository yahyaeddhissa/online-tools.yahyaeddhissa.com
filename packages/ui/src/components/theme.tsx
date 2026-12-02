import { Menu, MenuButton, MenuItem, MenuProvider } from "@ariakit/react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "../lib/utils";

export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "theme";

/** Inline in <head> to set the theme class before first paint. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

function applyTheme(pref: ThemePreference) {
    const dark =
        pref === "dark" ||
        (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
    const [theme, setThemeState] = useState<ThemePreference>("system");

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === "light" || stored === "dark") setThemeState(stored);
    }, []);

    useEffect(() => {
        if (theme !== "system") return;
        const mq = matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => applyTheme("system");
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, [theme]);

    const setTheme = useCallback((next: ThemePreference) => {
        setThemeState(next);
        if (next === "system") localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
    }, []);

    return { theme, setTheme };
}

const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
] as const;

export function ThemeToggle({ className }: { className?: string }) {
    const { theme, setTheme } = useTheme();
    return (
        <MenuProvider>
            <MenuButton
                aria-label="Change theme"
                className={cn(
                    "relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted",
                    className,
                )}
            >
                <Sun className="size-4.5 dark:hidden" aria-hidden />
                <Moon className="hidden size-4.5 dark:block" aria-hidden />
            </MenuButton>
            <Menu
                gutter={6}
                portal
                className="z-50 min-w-36 animate-pop-in rounded-lg border bg-surface p-1 text-sm shadow-lg"
            >
                {options.map(({ value, label, icon: Icon }) => (
                    <MenuItem
                        key={value}
                        onClick={() => setTheme(value)}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 data-active-item:bg-muted"
                    >
                        <Icon className="size-4" aria-hidden />
                        <span className="flex-1">{label}</span>
                        {theme === value ? (
                            <Check className="size-4 text-primary" aria-hidden />
                        ) : null}
                    </MenuItem>
                ))}
            </Menu>
        </MenuProvider>
    );
}
