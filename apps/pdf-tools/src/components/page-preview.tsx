import type { ReactNode } from "react";
import type { PdfSource } from "~/components/pdf-source";

export const PREVIEW_WIDTH = 240;

/** First-page preview. `overlay` receives px-per-point so it can mirror real PDF sizes. */
export function PagePreview({
    source,
    overlay,
}: {
    source: PdfSource;
    overlay?: (scale: number) => ReactNode;
}) {
    const scale = PREVIEW_WIDTH / source.pageWidth;
    return (
        <div
            className="relative shrink-0 overflow-hidden rounded-md border bg-white shadow-sm select-none"
            style={{
                width: PREVIEW_WIDTH,
                aspectRatio: `${source.pageWidth} / ${source.pageHeight}`,
            }}
        >
            <img
                src={source.thumbnail}
                alt="First page preview"
                className="size-full object-contain"
            />
            {overlay?.(scale)}
        </div>
    );
}
