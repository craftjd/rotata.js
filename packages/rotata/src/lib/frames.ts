export function findClosestDivisor(total: number, target: number): number {
    if (total % target === 0) {
        return target;
    }
    let adjustedTotal = total;
    if (adjustedTotal % 2 !== 0) {
        adjustedTotal += 1;
    }
    let closest = 0;
    const half = adjustedTotal / 2;
    for (let i = 0; i <= half; i++) {
        if (adjustedTotal % i === 0) {
            if (Math.abs(i - target) <= Math.abs(closest - target)) {
                closest = i;
            }
        }
    }
    return closest;
}

/**
 * Subsample frame URLs when `images` setting is lower than available paths
 * (legacy jQuery plugin behavior).
 */
export function selectFrameSources(imageList: string[], imagesSetting: number): string[] {
    const total = imageList.length;
    if (!total) {
        return [];
    }

    let dividesInto: number;
    if (total === imagesSetting) {
        dividesInto = total;
    } else {
        const greaterThanHalf = imagesSetting > total / 2;
        const ideal = greaterThanHalf ? total - imagesSetting : imagesSetting;
        dividesInto = findClosestDivisor(total, ideal);
    }

    const skipInterval = dividesInto > 1 ? Math.round(total / dividesInto) : 1;
    if (skipInterval <= 1) {
        return imageList.slice();
    }

    const sources: string[] = [];
    for (let i = 0; i < imageList.length; i++) {
        if (i % skipInterval === 0) {
            sources.push(imageList[i]!);
        }
    }
    return sources;
}
