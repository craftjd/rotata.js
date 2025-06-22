(function (global) {
    'use strict';

    var instances = new WeakMap();

    function extend(target) {
        var out = target || {};
        for (var i = 1; i < arguments.length; i++) {
            var source = arguments[i];
            if (!source) {
                continue;
            }
            for (var key in source) {
                if (Object.prototype.hasOwnProperty.call(source, key)) {
                    out[key] = source[key];
                }
            }
        }
        return out;
    }

    function qs(root, selector) {
        return root.querySelector(selector);
    }

    function addClass(el, className) {
        el.classList.add(className);
    }

    function removeClass(el, className) {
        el.classList.remove(className);
    }

    function setAttr(el, name, value) {
        el.setAttribute(name, value);
    }

    function hide(el) {
        el.style.display = 'none';
    }

    function setCursor(el, value) {
        el.style.cursor = value;
    }

    /** @param {number} limit */
    function createConcurrencyPool(limit) {
        var active = 0;
        var waiting = [];

        function finish() {
            active--;
            pump();
        }

        function pump() {
            while (active < limit && waiting.length) {
                active++;
                waiting.shift()(finish);
            }
        }

        return function run(task) {
            waiting.push(task);
            pump();
        };
    }

    function getLoadConcurrency() {
        var memory = navigator.deviceMemory;
        var cores = navigator.hardwareConcurrency;
        if (typeof memory === 'number' && memory <= 2) {
            return 3;
        }
        if (typeof cores === 'number' && cores <= 2) {
            return 4;
        }
        return 6;
    }

    function Rotata(root, settings) {
        this.root = root;
        this.canvas = qs(root, '.rotata__canvas');
        this.toggler = qs(root, '.rotata__toggler');
        this.imageContainer = qs(root, '.rotata__images');
        this.frames = [];
        this.ctx = this.canvas && this.canvas.getContext
            ? this.canvas.getContext('2d', { alpha: true })
            : null;
        this.animationId = null;
        this.orientationTimer = null;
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

        var defaults = {
            sensitivity: 0.1,
            cursorHoverName: 'grab',
            cursorActiveName: 'grabbing',
            images: 36,
            autoplay: false,
            playSpeed: 420,
            friction: 0.88,
            maxSpinVelocity: 6,
            requireClickToLoad: false,
            prefetchCount: 0,
            loadConcurrency: null,
            clickDebounceMs: 400,
            beforeInit: null,
            afterInit: null,
            onFirstDrag: null,
            onLoadProgress: null,
            onReady: null
        };

        var dataSettings = {};
        try {
            if (root.getAttribute('data-rotata-options')) {
                dataSettings = JSON.parse(root.getAttribute('data-rotata-options'));
            }
        } catch (error) {
            dataSettings = {};
        }

        this.settings = extend({}, defaults, dataSettings, settings);
        this.settings.loadConcurrency =
            this.settings.loadConcurrency || getLoadConcurrency();
        this.pixelsPerFrame = Math.max(4, Number(this.settings.sensitivity) || 8);
        this.autoplayStep = 1000 / Math.max(120, this.settings.playSpeed) / 60;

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

        if (this.settings.prefetchCount > 0) {
            this.prefetch(this.settings.imagePaths, this.settings.prefetchCount);
        }

        if (this.settings.requireClickToLoad) {
            this.bindClickToLoad();
        } else {
            this.beginLoad();
        }
    }

    Rotata.prototype.getPointerX = function (event) {
        if (typeof event.clientX === 'number') {
            return event.clientX;
        }
        return event.pageX;
    };

    Rotata.prototype.findClosestThatDividesInto = function (total, number) {
        if (total % number === 0) {
            return number;
        }
        if (total % 2 !== 0) {
            total += 1;
        }
        var closestNumber = 0;
        var half = total / 2;
        for (var i = 0; i <= half; i++) {
            if (total % i === 0) {
                if (Math.abs(i - number) <= Math.abs(closestNumber - number)) {
                    closestNumber = i;
                }
            }
        }
        return closestNumber;
    };

    Rotata.prototype.setLoadProgress = function (loaded, total) {
        var percent = total ? Math.round((loaded / total) * 100) : 0;
        if (typeof this.settings.onLoadProgress === 'function') {
            this.settings.onLoadProgress(percent, loaded, total);
            return;
        }
        var progress =
            this.root.querySelector('.rotata__progress') ||
            document.getElementById('rotata-progress');
        if (progress) {
            var bar =
                progress.querySelector('.rotata__progress-bar') ||
                progress.firstElementChild;
            if (bar) {
                bar.style.width = percent + '%';
            }
        }
    };

    Rotata.prototype.setStatus = function (status) {
        setAttr(this.root, 'data-rotata-status', status);
    };

    Rotata.prototype.init = function () {
        if (typeof this.settings.beforeInit === 'function') {
            this.settings.beforeInit(this.root);
        }
        this.setStatus('initiated');
        addClass(this.root, 'rotata--idle');
        if (this.imageContainer) {
            this.imageContainer.setAttribute('aria-hidden', 'true');
            hide(this.imageContainer);
        }
        this.properties.isClicked = false;
        setCursor(this.canvas, this.settings.cursorHoverName);
    };

    Rotata.prototype.prefetch = function (imageList, count) {
        var limit = Math.min(count, imageList.length);
        for (var i = 0; i < limit; i++) {
            var warm = new global.Image();
            if ('decoding' in warm) {
                warm.decoding = 'async';
            }
            warm.src = imageList[i];
        }
    };

    Rotata.prototype.bindClickToLoad = function () {
        var self = this;
        function onEnableClick(event) {
            event.preventDefault();
            event.stopPropagation();
            var now = Date.now();
            if (now - self.properties.lastEnableClickAt < self.settings.clickDebounceMs) {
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
    };

    Rotata.prototype.beginLoad = function () {
        if (this.properties.loadStarted) {
            return;
        }
        this.properties.loadStarted = true;
        this.properties.isLoading = true;
        removeClass(this.root, 'rotata--idle');
        addClass(this.root, 'rotata--loading');
        this.setStatus('loading');
        this.loadImages(this.settings.imagePaths, this.onAllImagesReady.bind(this));
    };

    Rotata.prototype.syncCanvasSize = function () {
        if (!this.canvas || !this.ctx) {
            return;
        }
        var rect = this.canvas.getBoundingClientRect();
        var dpr = global.devicePixelRatio || 1;
        var w = Math.max(1, Math.round(rect.width * dpr));
        var h = Math.max(1, Math.round(rect.height * dpr));
        if (this.canvas.width !== w || this.canvas.height !== h) {
            this.canvas.width = w;
            this.canvas.height = h;
        }
    };

    Rotata.prototype.normalizeAngle = function () {
        var count = this.frames.length;
        if (!count) {
            return;
        }
        while (this.angle < 0) {
            this.angle += count;
        }
        while (this.angle >= count) {
            this.angle -= count;
        }
    };

    Rotata.prototype.getFrameLayout = function (frame, cw, ch) {
        var iw = frame.width || frame.naturalWidth;
        var ih = frame.height || frame.naturalHeight;
        if (!iw || !ih) {
            return null;
        }
        var scale = Math.min(cw / iw, ch / ih);
        var dw = iw * scale;
        var dh = ih * scale;
        return {
            dx: (cw - dw) / 2,
            dy: (ch - dh) / 2,
            dw: dw,
            dh: dh
        };
    };

    Rotata.prototype.paintDrawable = function (frame, layout) {
        this.ctx.drawImage(frame, layout.dx, layout.dy, layout.dw, layout.dh);
    };

    Rotata.prototype.frameIndexFromAngle = function (angle) {
        var count = this.frames.length;
        if (!count) {
            return 0;
        }
        var wrapped = angle;
        while (wrapped < 0) {
            wrapped += count;
        }
        while (wrapped >= count) {
            wrapped -= count;
        }
        return Math.floor(wrapped + 0.5) % count;
    };

    Rotata.prototype.drawAngle = function (angle, force) {
        if (!this.ctx || !this.frames.length) {
            return;
        }
        var index = this.frameIndexFromAngle(angle);
        if (!force && index === this.displayFrameIndex) {
            return;
        }
        this.displayFrameIndex = index;
        var frame = this.frames[index];
        if (!frame) {
            return;
        }
        this.syncCanvasSize();
        var cw = this.canvas.width;
        var ch = this.canvas.height;
        var layout = this.getFrameLayout(frame, cw, ch);
        if (!layout) {
            return;
        }
        this.ctx.clearRect(0, 0, cw, ch);
        this.paintDrawable(frame, layout);
    };

    Rotata.prototype.clampVelocity = function (value) {
        var max = this.settings.maxSpinVelocity;
        if (value > max) {
            return max;
        }
        if (value < -max) {
            return -max;
        }
        return value;
    };

    Rotata.prototype.tick = function (timestamp) {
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
            this.velocity *= this.settings.friction;
            if (Math.abs(this.velocity) < 0.02) {
                this.velocity = 0;
            }
        }

        if (this.properties.isPlaying) {
            this.angle += this.autoplayStep * dt;
        } else {
            this.angle += this.velocity * dt;
        }

        this.normalizeAngle();
        this.drawAngle(this.angle);

        var shouldContinue =
            this.isDragging ||
            Math.abs(this.velocity) > 0.02 ||
            this.properties.isPlaying;

        if (shouldContinue) {
            this.rafId = global.requestAnimationFrame(this._onTick);
        } else {
            this.rafId = null;
            this.lastTick = 0;
        }
    };

    Rotata.prototype.ensureRenderLoop = function () {
        if (this.rafId !== null) {
            return;
        }
        this.rafId = global.requestAnimationFrame(this._onTick);
    };

    Rotata.prototype.stopRenderLoop = function () {
        if (this.rafId !== null) {
            global.cancelAnimationFrame(this.rafId);
            this.rafId = null;
            this.lastTick = 0;
        }
    };

    Rotata.prototype.applyDragDelta = function (deltaX) {
        var deltaAngle = -deltaX / this.pixelsPerFrame;
        var maxStep = 3;
        if (deltaAngle > maxStep) {
            deltaAngle = maxStep;
        } else if (deltaAngle < -maxStep) {
            deltaAngle = -maxStep;
        }
        this.angle += deltaAngle;
        this.normalizeAngle();
        this.drawAngle(this.angle);
        this.lastDragDeltaAngle = deltaAngle;
    };

    Rotata.prototype.onAllImagesReady = function () {
        this.properties.isLoading = false;
        this.properties.isLoaded = true;
        this.properties.readyToRotate = true;
        removeClass(this.root, 'rotata--loading');
        addClass(this.root, 'rotata--ready');
        this.setStatus('ready');
        this.angle = 0;
        this.velocity = 0;
        this.displayFrameIndex = -1;
        hide(this.toggler);
        this.bindOrientation();
        this.drawAngle(0, true);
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
    };

    Rotata.prototype.toDrawable = function (img, done) {
        if (global.createImageBitmap && img.complete && img.naturalWidth > 0) {
            global
                .createImageBitmap(img)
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
    };

    Rotata.prototype.loadOneFrame = function (src, done) {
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
    };

    Rotata.prototype.whenImageDecoded = function (img, done) {
        if (typeof img.decode === 'function' && img.complete && img.naturalWidth > 0) {
            img.decode().then(done).catch(done);
            return;
        }
        done();
    };

    Rotata.prototype.loadImages = function (imageList, callback) {
        var self = this;
        var settledCount = 0;
        var total = imageList.length;
        var sourcesToLoad = [];
        var greaterThanHalf = this.settings.images > total / 2;
        var dividesInto;

        if (total === this.settings.images) {
            dividesInto = total;
        } else {
            var ideal = greaterThanHalf
                ? total - this.settings.images
                : this.settings.images;
            dividesInto = this.findClosestThatDividesInto(total, ideal);
        }

        var skipInterval = dividesInto > 1 ? Math.round(total / dividesInto) : 1;
        for (var i = 0; i < imageList.length; i++) {
            if (skipInterval > 1 && i % skipInterval !== 0) {
                continue;
            }
            sourcesToLoad.push(imageList[i]);
        }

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
                    self.loadOneFrame(sourcesToLoad[index], function (drawable) {
                        slots[index] = drawable;
                        checkDone();
                        release();
                    });
                });
            })(j);
        }
    };

    Rotata.prototype.isMobileBrowser = function () {
        return /android|iphone|ipad|ipod|blackberry|iemobile|webos|opera mini/i.test(
            navigator.userAgent
        );
    };

    Rotata.prototype.activate = function () {
        if (this.isMobileBrowser()) {
            if (this.settings.sensitivity <= 2) {
                this.settings.sensitivity = 4;
            }
            addClass(this.root, 'rotata--mobile');
        }
        if (global.PointerEvent) {
            addClass(this.root, 'rotata--pointer');
        }
    };

    Rotata.prototype.onOrientationChange = function () {
        var landscape = window.innerWidth > window.innerHeight;
        removeClass(this.root, 'rotata--landscape');
        removeClass(this.root, 'rotata--portrait');
        addClass(this.root, landscape ? 'rotata--landscape' : 'rotata--portrait');
        this.displayFrameIndex = -1;
        this.drawAngle(this.angle, true);
    };

    Rotata.prototype.bindOrientation = function () {
        var self = this;
        this.onOrientationChange();
        window.addEventListener(
            'resize',
            function () {
                clearTimeout(self.orientationTimer);
                self.orientationTimer = setTimeout(function () {
                    self.onOrientationChange();
                }, 200);
            },
            { signal: this.signal }
        );
        window.addEventListener(
            'orientationchange',
            function () {
                clearTimeout(self.orientationTimer);
                self.orientationTimer = setTimeout(function () {
                    self.onOrientationChange();
                }, 200);
            },
            { signal: this.signal }
        );
    };

    Rotata.prototype.autoplay = function () {
        this.properties.isPlaying = true;
        this.ensureRenderLoop();
    };

    Rotata.prototype.attachListeners = function () {
        var self = this;

        function noteFirstDrag() {
            if (
                !self.properties.hasBeenDragged &&
                typeof self.settings.onFirstDrag === 'function'
            ) {
                self.settings.onFirstDrag(self.root);
            }
            self.properties.hasBeenDragged = true;
        }

        function handleDragMove(xPosition) {
            if (self.properties.currentPositionX === null) {
                self.properties.currentPositionX = xPosition;
                return;
            }
            var deltaX = xPosition - self.properties.currentPositionX;
            if (Math.abs(deltaX) < 0.5) {
                return;
            }
            noteFirstDrag();
            self.applyDragDelta(deltaX);
            self.properties.currentPositionX = xPosition;
        }

        if (global.PointerEvent) {
            this.canvas.addEventListener(
                'pointerdown',
                function (event) {
                    if (!self.properties.readyToRotate) {
                        return;
                    }
                    event.preventDefault();
                    self.properties.isPlaying = false;
                    self.properties.activePointerId = event.pointerId;
                    self.isDragging = true;
                    self.canvas.setPointerCapture(event.pointerId);
                    setCursor(self.canvas, self.settings.cursorActiveName);
                    self.properties.currentPositionX = self.getPointerX(event);
                    self.properties.isClicked = true;
                    self.velocity = 0;
                    self.lastDragDeltaAngle = 0;
                },
                { signal: this.signal }
            );

            this.canvas.addEventListener(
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

            function endPointer(event) {
                if (event.pointerId !== self.properties.activePointerId) {
                    return;
                }
                self.properties.isClicked = false;
                self.isDragging = false;
                self.properties.activePointerId = null;
                self.properties.currentPositionX = null;
                setCursor(self.canvas, self.settings.cursorHoverName);
                self.velocity = self.clampVelocity(self.lastDragDeltaAngle || 0);
                if (Math.abs(self.velocity) > 0.02) {
                    self.ensureRenderLoop();
                }
                try {
                    self.canvas.releasePointerCapture(event.pointerId);
                } catch (e) {
                    /* noop */
                }
            }

            this.canvas.addEventListener('pointerup', endPointer, { signal: this.signal });
            this.canvas.addEventListener('pointercancel', endPointer, {
                signal: this.signal
            });
            return;
        }

        function onPointerMove(moveEvent) {
            if (!self.properties.isClicked || !self.properties.readyToRotate) {
                return;
            }
            handleDragMove(self.getPointerX(moveEvent));
        }

        function onPointerUp() {
            self.properties.isClicked = false;
            self.isDragging = false;
            self.properties.currentPositionX = null;
            self.velocity = self.clampVelocity(self.lastDragDeltaAngle || 0);
            if (Math.abs(self.velocity) > 0.02) {
                self.ensureRenderLoop();
            }
            window.removeEventListener('mousemove', onPointerMove);
            window.removeEventListener('touchmove', onPointerMove);
        }

        function onPointerDown(e) {
            if (!self.properties.readyToRotate) {
                return;
            }
            e.preventDefault();
            self.properties.isPlaying = false;
            self.isDragging = true;
            self.velocity = 0;
            self.lastDragDeltaAngle = 0;
            setCursor(self.canvas, self.settings.cursorActiveName);
            self.properties.currentPositionX = self.getPointerX(e);
            self.properties.isClicked = true;
            window.addEventListener('mousemove', onPointerMove);
            window.addEventListener('touchmove', onPointerMove, { passive: false });
        }

        this.canvas.addEventListener('mousedown', onPointerDown, { signal: this.signal });
        this.canvas.addEventListener('touchstart', onPointerDown, {
            signal: this.signal,
            passive: false
        });
        window.addEventListener('mouseup', onPointerUp, { signal: this.signal });
        window.addEventListener('touchend', onPointerUp, { signal: this.signal });
        window.addEventListener('touchcancel', onPointerUp, { signal: this.signal });
    };

    Rotata.prototype.destroy = function () {
        this.stopRenderLoop();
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
    };

    function create(element, options) {
        if (!element || !options || !options.imagePaths) {
            return null;
        }
        if (instances.has(element)) {
            return instances.get(element);
        }
        if (!element.querySelector('.rotata__canvas') || !options.imagePaths.length) {
            return null;
        }
        var instance = new Rotata(element, options);
        instances.set(element, instance);
        return instance;
    }

    global.Rotata = {
        create: create,
        createConcurrencyPool: createConcurrencyPool
    };
})(typeof window !== 'undefined' ? window : this);