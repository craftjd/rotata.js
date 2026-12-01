export function isEmbedMode(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    return new URLSearchParams(window.location.search).get('embed') === '1';
}

export function embedUrl(): string {
    const url = new URL(window.location.href);
    url.searchParams.set('embed', '1');
    url.hash = '';
    return url.pathname + url.search;
}
