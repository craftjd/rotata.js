(function ($) {
    'use strict';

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
        var imageContainer = el.find('.rotataImages').first();
        var images = $();
        var animationId = null;

        var defaults = {
            sensitivity: 0.1,
            cursorHoverName: 'grab',
            cursorActiveName: 'grabbing',
            images: 36,
            autoplay: false,
            playSpeed: 420,
            beforeInit: null,
            afterInit: null,
            onFirstDrag: null,
            onLoadProgress: null
        };

        var dataSettings = el.attr('data-rotata-options')
            ? JSON.parse(el.attr('data-rotata-options'))
            : {};

        this.settings = $.extend({}, defaults, dataSettings, settings);

        this.properties = {
            isLoaded: false,
            isClicked: false,
            currentPositionX: null,
            hasBeenDragged: false,
            isPlaying: false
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
            var percent = Math.round((loaded / total) * 100);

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

        this.init = function () {
            if (typeof this.settings.beforeInit === 'function') {
                this.settings.beforeInit(el);
            }

            el.attr('data-rotata-status', 'initiated');

            images = el.find('.rotataImages img');
            this.properties.isClicked = false;

            canvas.css('cursor', this.settings.cursorHoverName);
        };

        this.loadImages = function (imageList, callback) {
            if (this.properties.isLoaded) {
                return;
            }

            var self = this;
            var count = 0;
            var preloaded = images.length > 0;
            var total = imageList.length + images.length;

            if (preloaded) {
                images.each(function () {
                    $(this).clone().appendTo(imageContainer);
                });
            }

            function done() {
                images = imageContainer.find('img');
                self.properties.isLoaded = true;
                self.attachListeners();
                callback();
            }

            function check(target, loaded) {
                if (loaded === target) {
                    done();
                }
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

                var img = document.createElement('img');
                img.src = imageList[i];

                img.addEventListener('load', function () {
                    if (this.complete) {
                        count++;
                        self.setLoadProgress(count, imageList.length);
                        check(dividesInto, count);
                    }
                });

                imageContainer.append(img);
            }
        };

        this.isMobileBrowser = function () {
            return /android|iphone|ipad|ipod|blackberry|iemobile|webos|opera mini/i.test(
                navigator.userAgent
            );
        };

        this.activate = function () {
            if (this.isMobileBrowser()) {
                this.settings.sensitivity = 4;
            }
        };

        this.updateFrame = function (direction, speed) {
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

            images.on('mousedown touchstart', function (e) {
                e.preventDefault();
            });

            canvas.on('mousedown touchstart', function (e) {
                e.preventDefault();
                canvas.css('cursor', self.settings.cursorActiveName);

                if (e.type === 'touchstart') {
                    var touches = e.touches || (e.originalEvent && e.originalEvent.touches);
                    if (touches && touches.length === 1) {
                        self.properties.currentPositionX = touches[0].clientX;
                    }
                } else {
                    self.properties.currentPositionX = e.pageX;
                }

                self.properties.isClicked = true;

                $(window).on('mousemove.rotata touchmove.rotata', function (moveEvent) {
                    if (!self.properties.isClicked) {
                        return;
                    }

                    if (!self.properties.hasBeenDragged && typeof self.settings.onFirstDrag === 'function') {
                        self.settings.onFirstDrag(el);
                    }

                    var xPosition = moveEvent.pageX;
                    var newPos = mouseTracker.update(
                        xPosition,
                        self.properties.currentPositionX
                    );

                    if (moveEvent.type === 'touchmove') {
                        var touchList =
                            moveEvent.touches ||
                            (moveEvent.originalEvent && moveEvent.originalEvent.touches);
                        if (touchList && touchList.length) {
                            xPosition = touchList[0].pageX;
                            newPos = mouseTracker.update(
                                xPosition,
                                self.properties.currentPositionX
                            );
                        }
                    }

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

            $(window).on('mouseup.rotata touchend.rotata', function () {
                if (self.properties.isClicked) {
                    self.properties.isClicked = false;
                    $(window).off('mousemove.rotata touchmove.rotata');
                }
            });

            canvas.on('mouseup touchend', function () {
                canvas.css('cursor', self.settings.cursorHoverName);
            });
        };

        this.init();
        this.loadImages(
            this.settings.imagePaths,
            function () {
                el.find('.rotata-toggler').hide();

                if (typeof this.settings.afterInit === 'function') {
                    this.settings.afterInit(el);
                }

                if (this.settings.autoplay) {
                    this.autoplay();
                }
            }.bind(this)
        );
        this.activate();
    }
})(jQuery);