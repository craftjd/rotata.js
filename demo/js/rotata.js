(function ($) {
    'use strict';

    var POINTER_DOWN = 'mousedown.rotata touchstart.rotata';
    var POINTER_MOVE = 'mousemove.rotata touchmove.rotata';
    var POINTER_UP = 'mouseup.rotata touchend.rotata touchcancel.rotata';

    $.fn.rotata = function (options) {
        if (!options || !options.imagePaths) {
            return this;
        }

        return this.each(function () {
            var $root = $(this);

            if ($root.data('rotataPlugin')) {
                return;
            }

            var plugin = new Rotata($root, options);
            $root.data('rotataPlugin', plugin);
        });
    };

    function Rotata(el, settings) {
        var currentImage = 0;
        var previousImage = 0;
        var canvas = el.find('.canvas').first();
        var toggler = el.find('.rotata-toggler').first();
        var imageContainer = el.find('.rotataImages').first();
        var images = $();
        var animationId = null;
        var orientationTimer = null;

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
            if (el.attr('data-rotata-options')) {
                dataSettings = JSON.parse(el.attr('data-rotata-options'));
            }
        } catch (parseError) {
            dataSettings = {};
        }

        this.settings = $.extend({}, defaults, dataSettings, settings);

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

        function inertiaPoint() {
            var dx = 0;
            var framesToJump = 1;
            var maxFrames = 3;
            var a = 1.3;
            var b = 0.075;
            var c = 2.7;

            this.update = function (input, ref) {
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
            };
        }

        this.getPointerX = function (event) {
            if (event.type.indexOf('touch') === 0) {
                var touches =
                    event.touches ||
                    (event.originalEvent && event.originalEvent.touches) ||
                    event.changedTouches ||
                    (event.originalEvent && event.originalEvent.changedTouches);
                if (touches && touches.length) {
                    return touches[0].clientX;
                }
            }

            if (typeof event.clientX === 'number') {
                return event.clientX;
            }

            return event.pageX;
        };

        this.findClosestThatDividesInto = function (total, number) {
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

        this.setLoadProgress = function (loaded, total) {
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

        this.setStatus = function (status) {
            el.attr('data-rotata-status', status);
        };

        this.init = function () {
            if (typeof this.settings.beforeInit === 'function') {
                this.settings.beforeInit(el);
            }

            this.setStatus('initiated');
            el.addClass('rotata--idle');

            images = el.find('.rotataImages img');
            this.properties.isClicked = false;
            canvas.css('cursor', this.settings.cursorHoverName);
        };

        this.prefetch = function (imageList, count) {
            var limit = Math.min(count, imageList.length);

            for (var i = 0; i < limit; i++) {
                var warm = new window.Image();
                if ('decoding' in warm) {
                    warm.decoding = 'async';
                }
                warm.src = imageList[i];
            }
        };

        this.bindClickToLoad = function () {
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

            toggler.on('click', onEnableClick);
            canvas.on('click', onEnableClick);
        };

        this.beginLoad = function () {
            if (this.properties.loadStarted) {
                return;
            }

            this.properties.loadStarted = true;
            this.properties.isLoading = true;
            el.removeClass('rotata--idle').addClass('rotata--loading');
            this.setStatus('loading');

            this.loadImages(this.settings.imagePaths, this.onAllImagesReady.bind(this));
        };

        this.onAllImagesReady = function () {
            this.properties.isLoading = false;
            this.properties.isLoaded = true;
            this.properties.readyToRotate = true;

            el.removeClass('rotata--loading').addClass('rotata--ready');
            this.setStatus('ready');

            if (images.length) {
                images.removeClass('show');
                images.eq(0).addClass('show');
                previousImage = 0;
                currentImage = 0;
            }

            toggler.hide();
            this.attachListeners();
            this.bindOrientation();

            if (typeof this.settings.onReady === 'function') {
                this.settings.onReady(el);
            }

            if (typeof this.settings.afterInit === 'function') {
                this.settings.afterInit(el);
            }

            if (this.settings.autoplay) {
                this.autoplay();
            }
        };

        this.whenImageDecoded = function (img, done) {
            if (
                typeof img.decode === 'function' &&
                img.complete &&
                img.naturalWidth > 0
            ) {
                img.decode().then(done).catch(done);
                return;
            }
            done();
        };

        this.waitForAllDecoded = function (imgElements, done) {
            if (!imgElements.length) {
                done();
                return;
            }

            var self = this;
            var remaining = imgElements.length;

            function finishOne() {
                remaining--;
                if (remaining <= 0) {
                    done();
                }
            }

            for (var i = 0; i < imgElements.length; i++) {
                self.whenImageDecoded(imgElements[i], finishOne);
            }
        };

        this.bindImageElement = function (imgEl, src, onSettled) {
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

        this.loadImages = function (imageList, callback) {
            var self = this;
            var settledCount = 0;
            var preloaded = images.length > 0;
            var total = imageList.length + images.length;
            var sourcesToLoad = [];
            var loadedElements = [];

            if (preloaded) {
                images.each(function () {
                    $(this).clone().appendTo(imageContainer);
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

            var skipInterval =
                dividesInto > 1 ? Math.round(total / dividesInto) : 1;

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
                    imageContainer.append(slots[k]);
                }
                loadedElements = slots.slice();

                self.waitForAllDecoded(loadedElements, function () {
                    images = imageContainer.find('img');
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

        this.isMobileBrowser = function () {
            return /android|iphone|ipad|ipod|blackberry|iemobile|webos|opera mini/i.test(
                navigator.userAgent
            );
        };

        this.activate = function () {
            if (this.isMobileBrowser()) {
                this.settings.sensitivity =
                    this.settings.sensitivity > 2
                        ? this.settings.sensitivity
                        : 4;
                el.addClass('rotata--mobile');
            }
        };

        this.onOrientationChange = function () {
            if (!images.length) {
                return;
            }

            var landscape = window.innerWidth > window.innerHeight;

            if (landscape) {
                images.css({ width: 'auto', height: '100%' });
            } else {
                images.css({ width: '100%', height: 'auto' });
            }

            if (!this.isMobileBrowser()) {
                return;
            }

            if (landscape) {
                canvas.css({
                    width: 'auto',
                    height: '100%',
                    left: '50%',
                    top: '',
                    transform: 'translateX(-50%)',
                    margin: '0'
                });
            } else {
                canvas.css({
                    width: '100%',
                    height: 'auto',
                    top: '50%',
                    left: '',
                    transform: 'translateY(-50%)'
                });
            }
        };

        this.bindOrientation = function () {
            var self = this;

            this.onOrientationChange();

            $(window).on('resize.rotata orientationchange.rotata', function () {
                window.clearTimeout(orientationTimer);
                orientationTimer = window.setTimeout(function () {
                    self.onOrientationChange();
                }, 200);
            });
        };

        this.updateFrame = function (direction, speed) {
            if (!this.properties.readyToRotate || !images.length) {
                return;
            }

            if (direction === 'prev') {
                currentImage = currentImage + speed;
                if (currentImage >= images.length) {
                    currentImage = 0;
                }
            } else if (direction === 'next') {
                currentImage = currentImage - speed;
                if (currentImage < 0) {
                    currentImage = images.length - 1;
                }
            } else {
                return;
            }

            images.eq(previousImage).removeClass('show');
            images.eq(currentImage).addClass('show');
            previousImage = currentImage;
        };

        this.autoplay = function () {
            var self = this;
            this.properties.isPlaying = true;

            animationId = window.setInterval(function () {
                self.updateFrame('next', 1);
            }, this.settings.playSpeed);
        };

        this.attachListeners = function () {
            var self = this;
            var mouseTracker = new inertiaPoint();

            images.on(POINTER_DOWN, function (e) {
                e.preventDefault();
            });

            canvas.on(POINTER_DOWN, function (e) {
                if (!self.properties.readyToRotate) {
                    return;
                }

                if (e.type === 'touchstart' && e.originalEvent && e.originalEvent.touches.length > 1) {
                    return;
                }

                e.preventDefault();
                canvas.css('cursor', self.settings.cursorActiveName);
                self.properties.currentPositionX = self.getPointerX(e);
                self.properties.isClicked = true;

                $(window).on(POINTER_MOVE, function (moveEvent) {
                    if (!self.properties.isClicked || !self.properties.readyToRotate) {
                        return;
                    }

                    if (
                        !self.properties.hasBeenDragged &&
                        typeof self.settings.onFirstDrag === 'function'
                    ) {
                        self.settings.onFirstDrag(el);
                    }

                    var xPosition = self.getPointerX(moveEvent);
                    var newPos = mouseTracker.update(
                        xPosition,
                        self.properties.currentPositionX
                    );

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
                });

                return false;
            });

            $(window).on(POINTER_UP, function () {
                if (self.properties.isClicked) {
                    self.properties.isClicked = false;
                    $(window).off(POINTER_MOVE);
                }
            });

            canvas.on('mouseup touchend touchcancel', function () {
                canvas.css('cursor', self.settings.cursorHoverName);
            });
        };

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
})(jQuery);