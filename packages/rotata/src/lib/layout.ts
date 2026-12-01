export interface FrameLayout {
    dx: number;
    dy: number;
    dw: number;
    dh: number;
}

export interface DrawableMetrics {
    width?: number;
    height?: number;
    naturalWidth?: number;
    naturalHeight?: number;
}

/** Letterbox drawable into canvas pixel dimensions. */
export function getFrameLayout(
    frame: DrawableMetrics,
    canvasWidth: number,
    canvasHeight: number
): FrameLayout | null {
    const iw = frame.width ?? frame.naturalWidth ?? 0;
    const ih = frame.height ?? frame.naturalHeight ?? 0;
    if (!iw || !ih || canvasWidth <= 0 || canvasHeight <= 0) {
        return null;
    }
    const scale = Math.min(canvasWidth / iw, canvasHeight / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    return {
        dx: (canvasWidth - dw) / 2,
        dy: (canvasHeight - dh) / 2,
        dw,
        dh
    };
}
