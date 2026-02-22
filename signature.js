/*!
 * Signature Pad v3.0.0-beta.4
 * https://github.com/szimek/signature_pad
 *
 * Copyright 2013-2018 Szymon Nowak
 * Released under the MIT license
 */
(function (global, factory) {
    if (typeof exports === 'object' && typeof module !== 'undefined') {
        module.exports = factory();
    } else if (typeof define === 'function' && define.amd) {
        define(factory);
    } else {
        global.SignaturePad = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var Point = function (x, y, pressure, time) {
        this.x = x;
        this.y = y;
        this.pressure = pressure || 0;
        this.time = time || Date.now();
    };

    Point.prototype.velocityFrom = function (start) {
        return (this.time !== start.time) ? this.distanceTo(start) / (this.time - start.time) : 0;
    };

    Point.prototype.distanceTo = function (start) {
        return Math.sqrt(Math.pow(this.x - start.x, 2) + Math.pow(this.y - start.y, 2));
    };

    Point.prototype.equals = function (other) {
        return this.x === other.x && this.y === other.y && this.time === other.time;
    };

    Point.prototype.toObject = function () {
        return {
            x: this.x,
            y: this.y,
            pressure: this.pressure,
            time: this.time
        };
    };

    var Bezier = function (startPoint, control2, control1, endPoint, startWidth, endWidth) {
        this.startPoint = startPoint;
        this.control2 = control2;
        this.control1 = control1;
        this.endPoint = endPoint;
        this.startWidth = startWidth;
        this.endWidth = endWidth;
    };

    Bezier.prototype.length = function () {
        var steps = 10;
        var length = 0;
        var px;
        var py;
        for (var i = 0; i <= steps; i += 1) {
            var t = i / steps;
            var dx = this.point(t, this.startPoint.x, this.control1.x, this.control2.x, this.endPoint.x) - (px || this.point(t, this.startPoint.x, this.control1.x, this.control2.x, this.endPoint.x));
            var dy = this.point(t, this.startPoint.y, this.control1.y, this.control2.y, this.endPoint.y) - (py || this.point(t, this.startPoint.y, this.control1.y, this.control2.y, this.endPoint.y));
            var dist = Math.sqrt(dx * dx + dy * dy);
            length += dist;
            px = this.point(t, this.startPoint.x, this.control1.x, this.control2.x, this.endPoint.x);
            py = this.point(t, this.startPoint.y, this.control1.y, this.control2.y, this.endPoint.y);
        }
        return length;
    };

    Bezier.prototype.point = function (t, start, c1, c2, end) {
        return (start * (1.0 - t) * (1.0 - t) * (1.0 - t))
            + (3.0 * c1 * (1.0 - t) * (1.0 - t) * t)
            + (3.0 * c2 * (1.0 - t) * t * t)
            + (end * t * t * t);
    };

    var SignaturePad = function (canvas, options) {
        var self = this;
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.dotSize = 0;
        this.minWidth = 0.5;
        this.maxWidth = 2.5;
        this.throttle = 16;
        this.minDistance = 5;
        this.penColor = '#000000';
        this.backgroundColor = '#ffffff';
        this.velocityFilterWeight = 0.7;
        this.lastVelocity = 0;
        this.lastWidth = (this.minWidth + this.maxWidth) / 2;
        this.points = [];
        this._isEmpty = true;
        this._mouseButtonDown = false;
        this._lastT = 0;

        if (options) {
            if (options.minWidth) {
                this.minWidth = options.minWidth;
            }
            if (options.maxWidth) {
                this.maxWidth = options.maxWidth;
            }
            if (options.throttle) {
                this.throttle = options.throttle;
            }
            if (options.minDistance) {
                this.minDistance = options.minDistance;
            }
            if (options.penColor) {
                this.penColor = options.penColor;
            }
            if (options.backgroundColor) {
                this.backgroundColor = options.backgroundColor;
            }
            if (options.velocityFilterWeight) {
                this.velocityFilterWeight = options.velocityFilterWeight;
            }
            if (options.dotSize) {
                this.dotSize = options.dotSize;
            }
        }

        this._bindEvents();
        this.clear();
    };

    SignaturePad.prototype.clear = function () {
        var ctx = this.ctx;
        var canvas = this.canvas;
        ctx.fillStyle = this.backgroundColor;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        this._isEmpty = true;
        this.points = [];
    };

    SignaturePad.prototype.fromDataURL = function (dataUrl, options, callback) {
        var self = this;
        var image = new Image();
        var ratio = window.devicePixelRatio || 1;

        image.onload = function () {
            self.ctx.drawImage(image, 0, 0, self.canvas.width, self.canvas.height);
        };
        image.onerror = function () {
            callback(new Error('Failed to load data URL.'));
        };
        image.src = dataUrl;
        this._isEmpty = false;
    };

    SignaturePad.prototype.toDataURL = function (type, encoderOptions) {
        var _type = type || 'image/png';
        var _encoderOptions = encoderOptions || 0.92;
        var canvasClone = this.canvas.cloneNode();
        var ctx = canvasClone.getContext("2d");
        ctx.drawImage(this.canvas, 0, 0);
        return canvasClone.toDataURL(_type, _encoderOptions);
    };

    SignaturePad.prototype.isEmpty = function () {
        return this._isEmpty;
    };

    SignaturePad.prototype._strokeUpdate = function (point) {
        var deltaMove = point.distanceTo(this.lastPoint);
        var deltaTime = point.time - this.lastTime;
        var velocity = deltaMove / deltaTime;
        var widthDelta = this.velocityFilterWeight * (velocity - this.lastVelocity);
        this.pendingWidthAdjust = deltaMove !== 0;
        this.lastVelocity += widthDelta;
        var width = this._strokeWidth(this.lastVelocity);
        var drawSteps = Math.floor(deltaMove / 5);

        if (drawSteps === 0) {
            drawSteps = 1;
        }

        for (var i = 0; i < drawSteps; i += 1) {
            var t = (i + 1) / drawSteps;
            var xMid = this.lastPoint.x + ((point.x - this.lastPoint.x) * t);
            var yMid = this.lastPoint.y + ((point.y - this.lastPoint.y) * t);
            this.lastWidth = this._strokeWidth(this.lastVelocity);
            this._drawPoint(xMid, yMid, this.lastWidth);
        }
    };

    SignaturePad.prototype._strokeWidth = function (velocity) {
        return Math.max(this.maxWidth / (velocity + 1), this.minWidth);
    };

    SignaturePad.prototype._drawPoint = function (x, y, size) {
        var ctx = this.ctx;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, 2 * Math.PI);
        ctx.fillStyle = this.penColor;
        ctx.fill();
    };

    SignaturePad.prototype._bindEvents = function () {
        var self = this;
        var element = this.canvas;

        element.addEventListener("pointerdown", function (event) {
            if (event.which === 1) {
                self._mouseButtonDown = true;
                self._strokeBegin(event);
            }
        });

        element.addEventListener("pointermove", function (event) {
            if (self._mouseButtonDown) {
                self._strokeUpdate(event);
            }
        });

        document.addEventListener("pointerup", function (event) {
            if (self._mouseButtonDown) {
                self._mouseButtonDown = false;
                self._strokeEnd(event);
            }
        });

        element.addEventListener("mousedown", function (event) {
            if (event.which === 1) {
                self._mouseButtonDown = true;
                self._strokeBegin(event);
            }
        });

        element.addEventListener("mousemove", function (event) {
            if (self._mouseButtonDown) {
                self._strokeUpdate(event);
            }
        });

        document.addEventListener("mouseup", function (event) {
            if (self._mouseButtonDown) {
                self._mouseButtonDown = false;
                self._strokeEnd(event);
            }
        });

        element.addEventListener("touchstart", function (event) {
            if (event.touches.length === 1) {
                var touch = event.touches[0];
                self._strokeBegin({
                    clientX: touch.clientX,
                    clientY: touch.clientY,
                    pressure: touch.force || 0.5
                });
            }
        });

        element.addEventListener("touchmove", function (event) {
            if (event.touches.length === 1) {
                var touch = event.touches[0];
                self._strokeUpdate({
                    clientX: touch.clientX,
                    clientY: touch.clientY,
                    pressure: touch.force || 0.5,
                    time: Date.now()
                });
            }
        });

        element.addEventListener("touchend", function (event) {
            if (event.touches.length === 0) {
                self._strokeEnd({ preventDefault: function () { } });
            }
        });
    };

    SignaturePad.prototype._strokeBegin = function (event) {
        var rect = this.canvas.getBoundingClientRect();
        this.lastPoint = new Point(
            event.clientX - rect.left,
            event.clientY - rect.top,
            event.pressure || 0.5,
            event.time
        );
    };

    SignaturePad.prototype._strokeUpdate = function (event) {
        var rect = this.canvas.getBoundingClientRect();
        var point = new Point(
            event.clientX - rect.left,
            event.clientY - rect.top,
            event.pressure || 0.5,
            event.time || Date.now()
        );

        var distance = point.distanceTo(this.lastPoint);
        var time = point.time - (this.lastTime || point.time);
        var velocity = distance / time;

        this.lastVelocity = this.velocityFilterWeight * velocity + (1 - this.velocityFilterWeight) * this.lastVelocity;
        this.lastWidth = this._strokeWidth(this.lastVelocity);

        if (distance > this.minDistance) {
            this._addPoint(point);
            this._draw();
        }

        this.lastPoint = point;
        this.lastTime = point.time;
    };

    SignaturePad.prototype._strokeEnd = function (event) {
        this._strokeUpdate(event);
    };

    SignaturePad.prototype._addPoint = function (point) {
        this.points.push({
            x: point.x,
            y: point.y,
            time: point.time,
            pressure: point.pressure
        });
    };

    SignaturePad.prototype._draw = function () {
        var ctx = this.ctx;
        var point = this.lastPoint;

        this._drawPoint(point.x, point.y, this.lastWidth);
        this._isEmpty = false;
    };

    return SignaturePad;
}));
