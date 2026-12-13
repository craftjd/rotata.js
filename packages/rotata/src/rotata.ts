import type { RotataInstance, RotataOptions } from './types.js';
import {
    autoplayStepFromPlaySpeed,
    clampVelocity,
    createConcurrencyPool,
    createSpinVelocitySampler,
    deltaAngleFromDrag,
    frameIndexFromAngle as indexFromAngle,
    getFrameLayout,
    getLoadConcurrency,
    loadProgressPercent,
    normalizeAngle as wrapAngle,
    pixelsPerFrameFromSensitivity,
    selectFrameSources,
    flingReleaseVelocity,
    SPIN_STOP_VELOCITY
} from './lib/index.js';

const global = typeof window !== 'undefined' ? window : globalThis;

const instances = new WeakMap<HTMLElement, Rotata>();

function qs(root: ParentNode, selector: string): HTMLElement | null {
    return root.querySelector(selector);
}

function addClass(el: Element, className: string): void {
    el.classList.add(className);
}

function removeClass(el: Element, className: string): void {
    el.classList.remove(className);
}

function setAttr(el: Element, name: string, value: string): void {
    el.setAttribute(name, value);
}

function hide(el: HTMLElement): void {
    el.style.display = 'none';
}

function setCursor(el: HTMLElement, value: string | undefined): void {
    el.style.cursor = value ?? '';
}

class Rotata {
    root: HTMLElement;
    canvas: HTMLCanvasElement;
    toggler: HTMLElement;
    imageContainer: HTMLElement | null;
    frames: Array<CanvasImageSource & { close?: () => void }>;
    ctx: CanvasRenderingContext2D | null;
    animationId: ReturnType<typeof setInterval> | null;
    orientationTimer: ReturnType<typeof setTimeout> | null;
    relayoutRafId: number | null;
    layoutObserver: ResizeObserver | null;
    abort: AbortController;
    signal: AbortSignal;
    angle: number;
    velocity: number;
    isDragging: boolean;
    rafId: number | null;
    lastTick: number;
    pixelsPerFrame: number;
    autoplayStep: number;
    displayFrameIndex: number;
    settings: RotataOptions & { loadConcurrency: number };
    properties: {
        isLoaded: boolean;
        readyToRotate: boolean;
        loadStarted: boolean;
        isLoading: boolean;
        isClicked: boolean;
        currentPositionX: number | null;
        hasBeenDragged: boolean;
        isPlaying: boolean;
        lastEnableClickAt: number;
        activePointerId: number | null;
    };
    lastDragDeltaAngle?: number;
    lastPointerMoveTime: number;
    spinSampler: ReturnType<typeof createSpinVelocitySampler>;
    _onTick: (timestamp: number) => void;

    constructor(root: HTMLElement, settings: RotataOptions) {
        this.root = root;
        const canvas = root.querySelector<HTMLCanvasElement>('.rotata__canvas');
        const toggler = qs(root, '.rotata__toggler');
        if (!canvas || !toggler) {
            throw new Error('rotata: markup requires .rotata__canvas and .rotata__toggler');
        }
        this.canvas = canvas;
        this.toggler = toggler;
        this.imageContainer = qs(root, '.rotata__images');
        this.frames = [];
        this.ctx =
            this.canvas && this.canvas.getContext ? this.canvas.getContext('2d', { alpha: true }) : null;
        this.animationId = null;
        this.orientationTimer = null;
        this.relayoutRafId = null;
        this.layoutObserver = null;
        this.abort = new AbortController();
        this.signal = this.abort.signal;
        this.angle = 0;
        this.velocity = 0;
        this.isDragging = false;
        this.rafId = null;
        this.lastTick = 0;
        this.pixelsPerFrame = 12;
        this.autoplayStep = 0.04;
        this.displayFrameIndex = -1;
        this.lastPointerMoveTime = 0;
        this.spinSampler = createSpinVelocitySampler();

        var defaults = {
            sensitivity: 0.1,
            cursorHoverName: 'grab',
            cursorActiveName: 'grabbing',
            images: 36,
            autoplay: false,
            playSpeed: 420,
            friction: 0.76,
            maxSpinVelocity: 7,
            requireClickToLoad: false,
            prefetchCount: 0,
            loadConcurrency: null,
            clickDebounceMs: 400,
            beforeInit: undefined,
            afterInit: undefined,
            onFirstDrag: undefined,
            onLoadProgress: undefined,
            onReady: undefined
        };

        let dataSettings: Partial<RotataOptions> = {};
        try {
            const raw = root.getAttribute('data-rotata-options');
            if (raw) {
                dataSettings = JSON.parse(raw) as Partial<RotataOptions>;
            }
        } catch {
            dataSettings = {};
        }

        this.settings = {
            ...defaults,
            ...dataSettings,
            ...settings,
            imagePaths: settings.imagePaths,
            loadConcurrency: settings.loadConcurrency ?? dataSettings.loadConcurrency ?? getLoadConcurrency()
        };
        this.pixelsPerFrame = pixelsPerFrameFromSensitivity(this.settings.sensitivity ?? 8);
        this.autoplayStep = autoplayStepFromPlaySpeed(this.settings.playSpeed ?? 420);

        this.properties = {
            isLoaded: false,
            readyToRotate: false,
            loadStarted: false,
            isLoading: false,
            isClicked: false,
            currentPositionX: null,
            hasBeenDragged: false,
            isPlaying: false,
            lastEnableClickAt: 0,
            activePointerId: null
        };

        this._onTick = this.tick.bind(this);

        this.init();
        this.activate();

        const prefetchCount = this.settings.prefetchCount ?? 0;
        if (prefetchCount > 0) {
            this.prefetch(this.settings.imagePaths, prefetchCount);
        }

        if (this.settings.requireClickToLoad) {
            this.bindClickToLoad();
        } else {
            this.beginLoad();
        }
    }

    getPointerX(event: MouseEvent | TouchEvent | PointerEvent): number {
        if ('clientX' in event && typeof event.clientX === 'number') {
            return event.clientX;
        }
        if ('touches' in event && event.touches[0]) {
            return event.touches[0].clientX;
        }
        return (event as MouseEvent).pageX;
    }

    setLoadProgress(loaded: number, total: number): void {
        const percent = loadProgressPercent(loaded, total);
        this.root.style.setProperty('--rotata-progress', `${percent}%`);

        const loadValue = this.root.querySelector('.rotata__load-value');
        if (loadValue) {
            loadValue.textContent = `${percent}%`;
        }

        const progress =
            this.root.querySelector('.rotata__progress[role="progressbar"]') ||
            this.root.querySelector('.rotata__progress') ||
            document.getElementById('rotata-progress');
        if (progress) {
            progress.setAttribute('aria-valuenow', String(percent));
            const bar = progress.querySelector('.rotata__progress-bar') || progress.firstElementChild;
            if (bar instanceof HTMLElement) {
                bar.style.width = `${percent}%`;
            }
        }

        if (typeof this.settings.onLoadProgress === 'function') {
            this.settings.onLoadProgress(percent, loaded, total);
        }
    }

    setStatus(status: string): void {
        setAttr(this.root, 'data-rotata-status', status);
    }

    init() {
        if (typeof this.settings.beforeInit === 'function') {
            this.settings.beforeInit(this.root);
        }
        this.setStatus('idle');
        addClass(this.root, 'rotata--idle');
        if (this.imageContainer) {
            this.imageContainer.setAttribute('aria-hidden', 'true');
            hide(this.imageContainer);
        }
        this.properties.isClicked = false;
        setCursor(this.canvas, this.settings.cursorHoverName);
    }

    prefetch(imageList: string[], count: number): void {
        var limit = Math.min(count, imageList.length);
        for (var i = 0; i < limit; i++) {
            var warm = new global.Image();
            if ('decoding' in warm) {
                warm.decoding = 'async';
            }
            warm.src = imageList[i];
        }
    }

    bindClickToLoad() {
        var self = this;
        function onEnableClick(event: Event) {
            event.preventDefault();
            event.stopPropagation();
            var now = Date.now();
            if (now - self.properties.lastEnableClickAt < (self.settings.clickDebounceMs ?? 400)) {
                return;
            }
            self.properties.lastEnableClickAt = now;
            if (self.properties.loadStarted || self.properties.readyToRotate) {
                return;
            }
            self.beginLoad();
        }
        this.toggler.addEventListener('click', onEnableClick, { signal: this.signal });
        this.canvas.addEventListener('click', onEnableClick, { signal: this.signal });
    }

    beginLoad() {
        if (this.properties.loadStarted) {
            return;
        }
        this.properties.loadStarted = true;
        this.properties.isLoading = true;
        removeClass(this.root, 'rotata--idle');
        addClass(this.root, 'rotata--loading');
        this.setStatus('loading');
        this.loadImages(this.settings.imagePaths, this.onAllImagesReady.bind(this));
    }

    persistAngle(): void {
        if (!this.frames.length) {
            return;
        }
        this.root.dataset.rotataAngle = String(this.angle);
    }

    restorePreservedAngle(): void {
        const count = this.frames.length;
        if (!count) {
            this.angle = 0;
            return;
        }
        const raw = this.root.dataset.rotataAngle;
        if (raw === undefined) {
            this.angle = 0;
            return;
        }
        const parsed = Number(raw);
        this.angle = Number.isFinite(parsed) ? wrapAngle(parsed, count) : 0;
    }

    syncCanvasSize() {
        if (!this.canvas || !this.ctx) {
            return;
        }
        var rect = this.canvas.getBoundingClientRect();
        var dpr = global.devicePixelRatio || 1;
        var w = Math.max(1, Math.round(rect.width * dpr));
        var h = Math.max(1, Math.round(rect.height * dpr));
        if (this.canvas.width === w && this.canvas.height === h) {
            return;
        }

        const prevW = this.canvas.width;
        const prevH = this.canvas.height;
        let preserved = false;

        if (prevW > 0 && prevH > 0 && this.properties.readyToRotate && this.displayFrameIndex >= 0) {
            const snapshot = typeof document !== 'undefined' ? document.createElement('canvas') : null;
            const snapshotCtx = snapshot?.getContext('2d');
            if (snapshot && snapshotCtx) {
                snapshot.width = prevW;
                snapshot.height = prevH;
                snapshotCtx.drawImage(this.canvas, 0, 0);
                this.canvas.width = w;
                this.canvas.height = h;
                this.ctx.drawImage(snapshot, 0, 0, prevW, prevH, 0, 0, w, h);
                preserved = true;
            }
        }

        if (!preserved) {
            this.canvas.width = w;
            this.canvas.height = h;
        }
    }

    normalizeAngle(): void {
        const count = this.frames.length;
        if (!count) {
            return;
        }
        this.angle = wrapAngle(this.angle, count);
    }

    getFrameLayoutForDrawable(frame: CanvasImageSource, cw: number, ch: number) {
        return getFrameLayout(frame as HTMLImageElement, cw, ch);
    }

    paintDrawable(
        frame: CanvasImageSource,
        layout: { dx: number; dy: number; dw: number; dh: number }
    ): void {
        this.ctx!.drawImage(frame, layout.dx, layout.dy, layout.dw, layout.dh);
    }

    frameIndexFromAngle(angle: number): number {
        return indexFromAngle(angle, this.frames.length);
    }

    snapAngleToNearestFrame(): void {
        const count = this.frames.length;
        if (!count) {
            return;
        }
        const index = this.frameIndexFromAngle(this.angle);
        this.angle = index;
        this.persistAngle();
    }

    drawAngle(angle: number, force?: boolean): void {
        if (!this.ctx || !this.frames.length) {
            return;
        }

        const index = this.frameIndexFromAngle(angle);
        if (!force && index === this.displayFrameIndex) {
            return;
        }

        const frame = this.frames[index];
        if (!frame) {
            return;
        }

        this.syncCanvasSize();
        var cw = this.canvas.width;
        var ch = this.canvas.height;
        const layout = this.getFrameLayoutForDrawable(frame, cw, ch);
        if (!layout) {
            return;
        }

        this.displayFrameIndex = index;
        this.ctx.clearRect(0, 0, cw, ch);
        this.paintDrawable(frame, layout);
        this.persistAngle();
    }

    clampVelocity(value: number): number {
        return clampVelocity(value, this.settings.maxSpinVelocity ?? 6);
    }

    tick(timestamp: number): void {
        if (!this.properties.readyToRotate) {
            this.rafId = null;
            return;
        }
        if (!this.lastTick) {
            this.lastTick = timestamp;
        }
        var dt = Math.min(32, timestamp - this.lastTick) / 16.67;
        this.lastTick = timestamp;

        if (!this.isDragging) {
            this.velocity = this.spinSampler.decayVelocity(this.velocity, this.settings.friction ?? 0.76, dt);
        }

        if (this.properties.isPlaying) {
            this.angle += this.autoplayStep * dt;
        } else {
            this.angle += this.velocity * dt;
        }

        this.normalizeAngle();
        this.drawAngle(this.angle);

        var shouldContinue =
            this.isDragging || Math.abs(this.velocity) > SPIN_STOP_VELOCITY || this.properties.isPlaying;

        if (shouldContinue) {
            this.rafId = global.requestAnimationFrame(this._onTick);
        } else {
            this.velocity = 0;
            this.snapAngleToNearestFrame();
            this.drawAngle(this.angle, true);
            this.rafId = null;
            this.lastTick = 0;
        }
    }

    ensureRenderLoop() {
        if (this.rafId !== null) {
            return;
        }
        this.rafId = global.requestAnimationFrame(this._onTick);
    }

    stopRenderLoop() {
        if (this.rafId !== null) {
            global.cancelAnimationFrame(this.rafId);
            this.rafId = null;
            this.lastTick = 0;
        }
    }

    applyDragDelta(deltaX: number): number {
        const deltaAngle = deltaAngleFromDrag(deltaX, this.pixelsPerFrame);
        this.angle += deltaAngle;
        this.normalizeAngle();
        this.drawAngle(this.angle);
        this.lastDragDeltaAngle = deltaAngle;
        return deltaAngle;
    }

    pointerNow(): number {
        if (typeof global.performance !== 'undefined' && typeof global.performance.now === 'function') {
            return global.performance.now();
        }
        return Date.now();
    }

    onAllImagesReady() {
        this.properties.isLoading = false;
        this.properties.isLoaded = true;
        this.properties.readyToRotate = true;
        removeClass(this.root, 'rotata--loading');
        addClass(this.root, 'rotata--ready');
        this.setStatus('ready');
        this.restorePreservedAngle();
        this.velocity = 0;
        this.displayFrameIndex = -1;
        hide(this.toggler);
        const poster = this.root.querySelector('.rotata__poster');
        if (poster instanceof HTMLElement) {
            poster.style.visibility = 'hidden';
            poster.setAttribute('hidden', '');
        }
        this.canvas.setAttribute('aria-hidden', 'false');
        const loadPanel = this.root.querySelector('.rotata__load');
        if (loadPanel instanceof HTMLElement) {
            loadPanel.hidden = true;
            hide(loadPanel);
        }
        this.root.style.removeProperty('--rotata-progress');
        this.bindLayoutWatchers();
        this.drawAngle(this.angle, true);
        this.attachListeners();
        if (typeof this.settings.onReady === 'function') {
            this.settings.onReady(this.root);
        }
        if (typeof this.settings.afterInit === 'function') {
            this.settings.afterInit(this.root);
        }
        if (this.settings.autoplay) {
            this.autoplay();
        }
    }

    toDrawable(img: HTMLImageElement, done: (drawable: CanvasImageSource) => void): void {
        if (global.createImageBitmap && img.complete && img.naturalWidth > 0) {
            const maxDim = this.settings.decodeMaxDimension;
            const w = img.naturalWidth;
            const h = img.naturalHeight;
            let bitmapOptions: ImageBitmapOptions | undefined;

            if (typeof maxDim === 'number' && maxDim > 0) {
                const longEdge = Math.max(w, h);
                if (longEdge > maxDim) {
                    const scale = maxDim / longEdge;
                    bitmapOptions = {
                        resizeWidth: Math.max(1, Math.round(w * scale)),
                        resizeHeight: Math.max(1, Math.round(h * scale)),
                        resizeQuality: 'high'
                    };
                }
            }

            global
                .createImageBitmap(img, bitmapOptions)
                .then(function (bitmap) {
                    img.src = '';
                    done(bitmap);
                })
                .catch(function () {
                    done(img);
                });
            return;
        }
        done(img);
    }

    loadOneFrame(src: string, done: (drawable: CanvasImageSource) => void): void {
        var self = this;
        var img = new Image();
        var settled = false;

        function settle() {
            if (settled) {
                return;
            }
            settled = true;
            self.whenImageDecoded(img, function () {
                self.toDrawable(img, done);
            });
        }

        img.alt = '';
        img.draggable = false;
        if ('loading' in img) {
            img.loading = 'eager';
        }
        img.addEventListener('load', settle);
        img.addEventListener('error', settle);
        img.src = src;
        if (img.complete) {
            settle();
        }
    }

    whenImageDecoded(img: HTMLImageElement, done: () => void): void {
        if (typeof img.decode === 'function' && img.complete && img.naturalWidth > 0) {
            img.decode().then(done).catch(done);
            return;
        }
        done();
    }

    loadImages(imageList: string[], callback: () => void): void {
        var self = this;
        var settledCount = 0;
        const sourcesToLoad = selectFrameSources(imageList, this.settings.images ?? imageList.length);

        var expectedCount = sourcesToLoad.length;
        if (!expectedCount) {
            callback();
            return;
        }

        var slots = new Array(expectedCount);
        var pool = createConcurrencyPool(this.settings.loadConcurrency);

        function checkDone() {
            settledCount++;
            self.setLoadProgress(settledCount, expectedCount);
            if (settledCount < expectedCount) {
                return;
            }
            self.frames = slots.slice();
            callback();
        }

        for (var j = 0; j < sourcesToLoad.length; j++) {
            (function (index) {
                pool(function (release) {
                    self.loadOneFrame(sourcesToLoad[index]!, function (drawable) {
                        slots[index] = drawable;
                        checkDone();
                        release();
                    });
                });
            })(j);
        }
    }

    isMobileBrowser() {
        return /android|iphone|ipad|ipod|blackberry|iemobile|webos|opera mini/i.test(navigator.userAgent);
    }

    activate() {
        if (this.isMobileBrowser()) {
            if ((this.settings.sensitivity ?? 8) <= 2) {
                this.settings.sensitivity = 4;
            }
            addClass(this.root, 'rotata--mobile');
        }
        if (global.PointerEvent) {
            addClass(this.root, 'rotata--pointer');
        }
    }

    relayout() {
        var landscape = global.innerWidth > global.innerHeight;
        removeClass(this.root, 'rotata--landscape');
        removeClass(this.root, 'rotata--portrait');
        addClass(this.root, landscape ? 'rotata--landscape' : 'rotata--portrait');
        this.syncCanvasSize();
        if (this.frames.length) {
            this.drawAngle(this.angle, true);
        }
    }

    scheduleRelayout() {
        var self = this;
        if (self.relayoutRafId !== null) {
            return;
        }
        self.relayoutRafId = global.requestAnimationFrame(function () {
            global.requestAnimationFrame(function () {
                self.relayoutRafId = null;
                self.relayout();
            });
        });
    }

    bindLayoutWatchers() {
        var self = this;
        this.relayout();
        window.addEventListener(
            'resize',
            function () {
                self.scheduleRelayout();
            },
            { signal: this.signal }
        );
        window.addEventListener(
            'orientationchange',
            function () {
                clearTimeout(self.orientationTimer ?? undefined);
                self.orientationTimer = setTimeout(function () {
                    self.relayout();
                }, 200);
            },
            { signal: this.signal }
        );

        if (typeof ResizeObserver === 'function') {
            this.layoutObserver = new ResizeObserver(function () {
                self.scheduleRelayout();
            });
            this.layoutObserver.observe(this.root);
            this.signal.addEventListener('abort', () => {
                this.layoutObserver?.disconnect();
                this.layoutObserver = null;
            });
        }
    }

    autoplay() {
        this.properties.isPlaying = true;
        this.ensureRenderLoop();
    }

    attachListeners() {
        const self = this;
        const canvas = this.canvas;

        function noteFirstDrag() {
            if (self.properties.hasBeenDragged) {
                return;
            }
            self.properties.hasBeenDragged = true;
            addClass(self.root, 'rotata--dragged');
            if (typeof self.settings.onFirstDrag === 'function') {
                self.settings.onFirstDrag(self.root);
            }
        }

        function handleDragMove(xPosition: number) {
            if (self.properties.currentPositionX === null) {
                self.properties.currentPositionX = xPosition;
                self.lastPointerMoveTime = self.pointerNow();
                return;
            }
            var deltaX = xPosition - self.properties.currentPositionX;
            if (Math.abs(deltaX) < 0.5) {
                return;
            }
            noteFirstDrag();
            const now = self.pointerNow();
            const deltaMs = Math.max(1, now - self.lastPointerMoveTime);
            const deltaAngle = self.applyDragDelta(deltaX);
            self.spinSampler.push(deltaAngle, deltaMs);
            self.lastPointerMoveTime = now;
            self.properties.currentPositionX = xPosition;
        }

        if (global.PointerEvent) {
            canvas.addEventListener(
                'pointerdown',
                function (event) {
                    if (!self.properties.readyToRotate) {
                        return;
                    }
                    event.preventDefault();
                    self.properties.isPlaying = false;
                    self.properties.activePointerId = event.pointerId;
                    self.isDragging = true;
                    canvas.setPointerCapture(event.pointerId);
                    setCursor(canvas, self.settings.cursorActiveName);
                    self.properties.currentPositionX = self.getPointerX(event);
                    self.properties.isClicked = true;
                    self.velocity = 0;
                    self.lastDragDeltaAngle = 0;
                    self.spinSampler.reset();
                    self.lastPointerMoveTime = self.pointerNow();
                },
                { signal: this.signal }
            );

            canvas.addEventListener(
                'pointermove',
                function (event) {
                    if (
                        !self.properties.isClicked ||
                        !self.properties.readyToRotate ||
                        event.pointerId !== self.properties.activePointerId
                    ) {
                        return;
                    }
                    handleDragMove(self.getPointerX(event));
                },
                { signal: this.signal }
            );

            function endPointer(event: PointerEvent) {
                if (event.pointerId !== self.properties.activePointerId) {
                    return;
                }
                self.properties.isClicked = false;
                self.isDragging = false;
                self.properties.activePointerId = null;
                self.properties.currentPositionX = null;
                setCursor(canvas, self.settings.cursorHoverName);
                self.velocity = self.clampVelocity(flingReleaseVelocity(self.spinSampler.get()));
                if (Math.abs(self.velocity) > SPIN_STOP_VELOCITY) {
                    self.ensureRenderLoop();
                }
                try {
                    canvas.releasePointerCapture(event.pointerId);
                } catch {
                    /* noop */
                }
            }

            canvas.addEventListener('pointerup', endPointer, { signal: this.signal });
            canvas.addEventListener('pointercancel', endPointer, {
                signal: this.signal
            });
            return;
        }

        function onPointerMove(moveEvent: MouseEvent | TouchEvent) {
            if (!self.properties.isClicked || !self.properties.readyToRotate) {
                return;
            }
            handleDragMove(self.getPointerX(moveEvent));
        }

        function onPointerUp() {
            self.properties.isClicked = false;
            self.isDragging = false;
            self.properties.currentPositionX = null;
            self.velocity = self.clampVelocity(flingReleaseVelocity(self.spinSampler.get()));
            if (Math.abs(self.velocity) > SPIN_STOP_VELOCITY) {
                self.ensureRenderLoop();
            }
            window.removeEventListener('mousemove', onPointerMove);
            window.removeEventListener('touchmove', onPointerMove);
        }

        function onPointerDown(e: MouseEvent | TouchEvent) {
            if (!self.properties.readyToRotate) {
                return;
            }
            e.preventDefault();
            self.properties.isPlaying = false;
            self.isDragging = true;
            self.velocity = 0;
            self.lastDragDeltaAngle = 0;
            self.spinSampler.reset();
            self.lastPointerMoveTime = self.pointerNow();
            setCursor(canvas, self.settings.cursorActiveName);
            self.properties.currentPositionX = self.getPointerX(e);
            self.properties.isClicked = true;
            window.addEventListener('mousemove', onPointerMove);
            window.addEventListener('touchmove', onPointerMove, { passive: false });
        }

        canvas.addEventListener('mousedown', onPointerDown, { signal: this.signal });
        canvas.addEventListener('touchstart', onPointerDown, {
            signal: this.signal,
            passive: false
        });
        window.addEventListener('mouseup', onPointerUp, { signal: this.signal });
        window.addEventListener('touchend', onPointerUp, { signal: this.signal });
        window.addEventListener('touchcancel', onPointerUp, { signal: this.signal });
    }

    destroy() {
        this.persistAngle();
        this.stopRenderLoop();
        if (this.relayoutRafId !== null) {
            global.cancelAnimationFrame(this.relayoutRafId);
            this.relayoutRafId = null;
        }
        if (this.layoutObserver) {
            this.layoutObserver.disconnect();
            this.layoutObserver = null;
        }
        if (this.animationId) {
            clearInterval(this.animationId);
        }
        for (var i = 0; i < this.frames.length; i++) {
            var frame = this.frames[i];
            if (frame && typeof frame.close === 'function') {
                frame.close();
            }
        }
        this.frames = [];
        this.abort.abort();
        instances.delete(this.root);
    }
}

export function createRotata(
    element: HTMLElement | null,
    options: RotataOptions | null | undefined
): RotataInstance | null {
    if (!element || !options?.imagePaths) {
        return null;
    }
    if (instances.has(element)) {
        const existing = instances.get(element)!;
        return {
            root: existing.root,
            destroy: () => existing.destroy(),
            relayout: () => existing.relayout()
        };
    }
    if (!element.querySelector('.rotata__canvas') || !options.imagePaths.length) {
        return null;
    }
    const instance = new Rotata(element, options);
    instances.set(element, instance);
    return {
        root: instance.root,
        destroy: () => instance.destroy(),
        relayout: () => instance.relayout()
    };
}

export { createConcurrencyPool } from './lib/index.js';
