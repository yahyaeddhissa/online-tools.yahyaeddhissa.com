import { useCallback, useState } from "react";

/** Runs one async task at a time and tracks progress, result and a readable error. */
export function useJob<T>() {
    const [running, setRunning] = useState(false);
    const [progress, setProgress] = useState(0);
    const [result, setResult] = useState<T | null>(null);
    const [error, setError] = useState("");

    const run = useCallback(
        async (task: (onProgress: (fraction: number) => void) => Promise<T>) => {
            setRunning(true);
            setProgress(0);
            setError("");
            setResult(null);
            try {
                setResult(await task(setProgress));
            } catch (e) {
                setError(e instanceof Error && e.message ? e.message : "Something went wrong");
            } finally {
                setRunning(false);
            }
        },
        [],
    );

    const reset = useCallback(() => {
        setResult(null);
        setError("");
        setProgress(0);
    }, []);

    return { running, progress, result, error, run, reset };
}
