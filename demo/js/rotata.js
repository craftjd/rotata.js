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

    function Rotata(root, settings) {
        this.root = root;
        this.canvas = qs(root, '.canvas');
        this.toggler = qs(root, '.rotata-toggler');
        this.imageContainer = qs(root, '.rotataImages');
        this.images = [];
        this.animationId = null;
        this.orientationTimer = null;
        this.abort = new AbortController();
        this.signal = this.abort.signal;

        var defaults = {
            sensitivity: 0.1,
            cursorHoverName: 'grab',
            cursorActiveName: 'grabbing',
            images: 36,
            autoplay: false,
            playSpeed: 420,
            requireClickToLoad: false,
            prefetchCount: 0,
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
        this.properties = {
            isLoaded: false,
            readyToRotate: false,
            loadStarted: false,
            isLoading: false,
            isClicked: false,
            currentPositionX: null,
            hasBeenDragged: false,
            isPlaying: false,
            lastEnableClickAt: 0
        };

        this.currentImage = 0;
        this.previousImage = 0;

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

    Rotata.prototype.inertiaPoint = function () {
        var dx = 0;
        var framesToJump = 1;
        var maxFrames = 3;
        var a = 1.3;
        var b = 0.075;
        var c = 2.7;

        return {
            update: function (input, ref) {
                dx = input - ref;

                if (Math.abs(dx) > 0) {
                    framesToJump = Math.min(
                        c * (a - Math.pow(a, -Math.abs(dx) * b)),
                        maxFrames
                    );
                    ref += dx;
                }

                return {
                    posX: Number(ref.toFixed(2)),
                    framesToJump: Number(framesToJump.toFixed())
                };
            }
        };
    };

    Rotata.prototype.getPointerX = function (event) {
        if (event.type.indexOf('touch') === 0) {
            var touches = event.touches || event.changedTouches;
            if (touches && touches.length) {
                return touches[0].clientX;
            }
        }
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
        var progress = document.getElementById('progressElement');
        if (progress) {
            var bar = progress.querySelector('.bar') || progress.firstElementChild;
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
        this.images = Array.prototype.slice.call(
            this.imageContainer.querySelectorAll('img')
        );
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

    Rotata.prototype.onAllImagesReady = function () {
        this.properties.isLoading = false;
        this.properties.isLoaded = true;
        this.properties.readyToRotate = true;
        removeClass(this.root, 'rotata--loading');
        addClass(this.root, 'rotata--ready');
        this.setStatus('ready');
        if (this.images.length) {
            this.images.forEach(function (img) {
                img.classList.remove('show');
            });
            this.images[0].classList.add('show');
            this.previousImage = 0;
            this.currentImage = 0;
        }
        hide(this.toggler);
        this.attachListeners();
        this.bindOrientation();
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

    Rotata.prototype.whenImageDecoded = function (img, done) {
        if (typeof img.decode === 'function' && img.complete && img.naturalWidth > 0) {
            img.decode().then(done).catch(done);
            return;
        }
        done();
    };

    Rotata.prototype.waitForAllDecoded = function (imgElements, done) {
        var self = this;
        if (!imgElements.length) {
            done();
            return;
        }
        var remaining = imgElements.length;
        function finishOne() {
            remaining--;
            if (remaining <= 0) {
                done();
            }
        }
        for (var i = 0; i < imgElements.length; i++) {
            this.whenImageDecoded(imgElements[i], finishOne);
        }
    };

    Rotata.prototype.bindImageElement = function (imgEl, src, onSettled) {
        var settled = false;
        function settle() {
            if (settled) {
                return;
            }
            settled = true;
            onSettled(imgEl);
        }
        imgEl.addEventListener('load', settle);
        imgEl.addEventListener('error', settle);
        imgEl.src = src;
        if (imgEl.complete) {
            settle();
        }
    };

    Rotata.prototype.loadImages = function (imageList, callback) {
        var self = this;
        var settledCount = 0;
        var preloaded = this.images.length > 0;
        var total = imageList.length + this.images.length;
        var sourcesToLoad = [];

        if (preloaded) {
            this.images.forEach(function (img) {
                self.imageContainer.appendChild(img.cloneNode(true));
            });
        }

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
        function onImageSettled(index, imgEl) {
            slots[index] = imgEl;
            settledCount++;
            self.setLoadProgress(settledCount, expectedCount);
            if (settledCount < expectedCount) {
                return;
            }
            for (var k = 0; k < slots.length; k++) {
                self.imageContainer.appendChild(slots[k]);
            }
            self.waitForAllDecoded(slots.slice(), function () {
                self.images = Array.prototype.slice.call(
                    self.imageContainer.querySelectorAll('img')
                );
                callback();
            });
        }

        for (var j = 0; j < sourcesToLoad.length; j++) {
            (function (index) {
                var img = document.createElement('img');
                img.alt = '';
                img.draggable = false;
                if ('loading' in img) {
                    img.loading = 'eager';
                }
                self.bindImageElement(img, sourcesToLoad[index], function (imgEl) {
                    onImageSettled(index, imgEl);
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
    };

    Rotata.prototype.onOrientationChange = function () {
        if (!this.images.length) {
            return;
        }
        var landscape = window.innerWidth > window.innerHeight;
        for (var i = 0; i < this.images.length; i++) {
            var img = this.images[i];
            if (landscape) {
                img.style.width = 'auto';
                img.style.height = '100%';
            } else {
                img.style.width = '100%';
                img.style.height = 'auto';
            }
        }
        if (!this.isMobileBrowser()) {
            return;
        }
        if (landscape) {
            this.canvas.style.width = 'auto';
            this.canvas.style.height = '100%';
            this.canvas.style.left = '50%';
            this.canvas.style.top = '';
            this.canvas.style.transform = 'translateX(-50%)';
            this.canvas.style.margin = '0';
        } else {
            this.canvas.style.width = '100%';
            this.canvas.style.height = 'auto';
            this.canvas.style.top = '50%';
            this.canvas.style.left = '';
            this.canvas.style.transform = 'translateY(-50%)';
        }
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

    Rotata.prototype.updateFrame = function (direction, speed) {
        if (!this.properties.readyToRotate || !this.images.length) {
            return;
        }
        if (direction === 'prev') {
            this.currentImage += speed;
            if (this.currentImage >= this.images.length) {
                this.currentImage = 0;
            }
        } else if (direction === 'next') {
            this.currentImage -= speed;
            if (this.currentImage < 0) {
                this.currentImage = this.images.length - 1;
            }
        } else {
            return;
        }
        this.images[this.previousImage].classList.remove('show');
        this.images[this.currentImage].classList.add('show');
        this.previousImage = this.currentImage;
    };

    Rotata.prototype.autoplay = function () {
        var self = this;
        this.properties.isPlaying = true;
        this.animationId = window.setInterval(function () {
            self.updateFrame('next', 1);
        }, this.settings.playSpeed);
    };

    Rotata.prototype.attachListeners = function () {
        var self = this;
        var mouseTracker = this.inertiaPoint();

        this.images.forEach(function (img) {
            img.addEventListener(
                'mousedown',
                function (e) {
                    e.preventDefault();
                },
                { signal: self.signal }
            );
            img.addEventListener(
                'touchstart',
                function (e) {
                    e.preventDefault();
                },
                { signal: self.signal, passive: false }
            );
        });

        function onPointerUp() {
            if (self.properties.isClicked) {
                self.properties.isClicked = false;
                window.removeEventListener('mousemove', onPointerMove);
                window.removeEventListener('touchmove', onPointerMove);
            }
        }

        function onPointerMove(moveEvent) {
            if (!self.properties.isClicked || !self.properties.readyToRotate) {
                return;
            }
            if (
                !self.properties.hasBeenDragged &&
                typeof self.settings.onFirstDrag === 'function'
            ) {
                self.settings.onFirstDrag(self.root);
            }
            var xPosition = self.getPointerX(moveEvent);
            var newPos = mouseTracker.update(xPosition, self.properties.currentPositionX);
            var delta = Math.abs(self.properties.currentPositionX - xPosition);
            if (delta >= self.settings.sensitivity) {
                if (self.properties.currentPositionX - xPosition >= self.settings.sensitivity) {
                    self.updateFrame('prev', newPos.framesToJump);
                } else {
                    self.updateFrame('next', newPos.framesToJump);
                }
                self.properties.currentPositionX = xPosition;
            }
            self.properties.hasBeenDragged = true;
        }

        function onPointerDown(e) {
            if (!self.properties.readyToRotate) {
                return;
            }
            if (e.type === 'touchstart' && e.touches && e.touches.length > 1) {
                return;
            }
            e.preventDefault();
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
        this.canvas.addEventListener(
            'mouseup',
            function () {
                setCursor(self.canvas, self.settings.cursorHoverName);
            },
            { signal: this.signal }
        );
    };

    Rotata.prototype.destroy = function () {
        if (this.animationId) {
            clearInterval(this.animationId);
        }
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
        var instance = new Rotata(element, options);
        instances.set(element, instance);
        return instance;
    }

    function initAll(selector) {
        var nodes = document.querySelectorAll(selector || '[data-rotata]');
        var created = [];
        for (var i = 0; i < nodes.length; i++) {
            var node = nodes[i];
            var paths = node.getAttribute('data-rotata-images');
            if (!paths) {
                continue;
            }
            created.push(create(node, { imagePaths: JSON.parse(paths) }));
        }
        return created;
    }

    global.Rotata = {
        create: create,
        initAll: initAll
    };
})(typeof window !== 'undefined' ? window : this);