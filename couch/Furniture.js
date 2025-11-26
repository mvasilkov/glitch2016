/// <reference path="couch.d.ts" />
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var furnitureConfigs = {
    table: { type: 'table', width: 120, height: 80, mass: 50, color: '#8B4513' },
    chair: { type: 'chair', width: 60, height: 80, mass: 20, color: '#A0522D' },
    tvStand: { type: 'tvStand', width: 150, height: 60, mass: 40, color: '#654321' },
    bookshelf: { type: 'bookshelf', width: 100, height: 150, mass: 30, color: '#DEB887' },
    coffeeTable: { type: 'coffeeTable', width: 80, height: 40, mass: 25, color: '#CD853F' },
    vase: { type: 'vase', width: 30, height: 60, mass: 10, color: '#FF69B4' }
};
var Furniture = /** @class */ (function (_super) {
    __extends(Furniture, _super);
    function Furniture(type, x, y) {
        if (x === void 0) { x = 0; }
        if (y === void 0) { y = 0; }
        var _this = this;
        var config = furnitureConfigs[type];
        _this = _super.call(this, config.mass) || this;
        _this.type = type;
        _this.width = config.width;
        _this.height = config.height;
        _this.rotation = 0;
        _this.scale = 1;
        _this.color = config.color;
        _this.selected = false;
        // Create vertices for the furniture
        _this.createVertices(x, y);
        return _this;
    }
    Furniture.prototype.createVertices = function (x, y) {
        var halfWidth = this.width * 0.5 * this.scale;
        var halfHeight = this.height * 0.5 * this.scale;
        // Create four corner vertices
        new Point(this, x - halfWidth, y - halfHeight);
        new Point(this, x + halfWidth, y - halfHeight);
        new Point(this, x + halfWidth, y + halfHeight);
        new Point(this, x - halfWidth, y + halfHeight);
        // Create boundaries (edges)
        for (var i = 0; i < 4; ++i) {
            var p0 = this.vertices[i];
            var p1 = this.vertices[(i + 1) % 4];
            new Constraint(this, p0, p1, 0, true);
        }
        // Create internal constraints for rigidity
        new Constraint(this, this.vertices[0], this.vertices[2], 0.01);
        new Constraint(this, this.vertices[1], this.vertices[3], 0.01);
    };
    Furniture.prototype.rotate = function (angle) {
        this.rotation += angle;
        var center = this.center;
        // Rotate all vertices around the center
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            var dx = p.position.x - center.x;
            var dy = p.position.y - center.y;
            var newX = dx * Math.cos(angle) - dy * Math.sin(angle) + center.x;
            var newY = dx * Math.sin(angle) + dy * Math.cos(angle) + center.y;
            p.position.set(newX, newY);
            p.oldPosition.set(newX, newY);
        }
        this.boundingBox();
    };
    Furniture.prototype.scaleBy = function (factor) {
        this.scale *= factor;
        var center = this.center;
        // Scale all vertices around the center
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            var dx = p.position.x - center.x;
            var dy = p.position.y - center.y;
            var newX = center.x + dx * factor;
            var newY = center.y + dy * factor;
            p.position.set(newX, newY);
            p.oldPosition.set(newX, newY);
        }
        this.boundingBox();
    };
    Furniture.prototype.setPosition = function (x, y) {
        var center = this.center;
        var dx = x - center.x;
        var dy = y - center.y;
        // Move all vertices
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            p.position.x += dx;
            p.position.y += dy;
            p.oldPosition.x += dx;
            p.oldPosition.y += dy;
        }
        this.boundingBox();
    };
    Furniture.prototype.paint = function (context) {
        context.beginPath();
        // Draw the furniture
        var p0 = this.positions[0];
        context.moveTo(p0.x, p0.y);
        for (var i = 1; i < this.positions.length; ++i) {
            var p = this.positions[i];
            context.lineTo(p.x, p.y);
        }
        context.closePath();
        context.fillStyle = this.color;
        context.fill();
        // Draw selection border if selected
        if (this.selected) {
            context.strokeStyle = '#FFD600';
            context.lineWidth = 3;
            context.stroke();
            // Draw rotation handle
            var center = this.center;
            var handleRadius = 15;
            var handleX = center.x + (this.width * 0.5 + handleRadius) * Math.cos(this.rotation);
            var handleY = center.y + (this.width * 0.5 + handleRadius) * Math.sin(this.rotation);
            context.beginPath();
            context.arc(handleX, handleY, handleRadius, 0, Math.PI * 2);
            context.fillStyle = '#FFD600';
            context.fill();
            context.strokeStyle = '#000';
            context.lineWidth = 2;
            context.stroke();
        }
        // Draw furniture type label
        context.save();
        context.translate(this.center.x, this.center.y);
        context.rotate(this.rotation);
        context.font = 'bold 16px Arial';
        context.fillStyle = '#fff';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(this.type, 0, 0);
        context.restore();
        this.drag();
    };
    // Override integrate to make furniture static
    Furniture.prototype.integrate = function () {
        // Furniture is static, so don't apply gravity or movement
        for (var _i = 0, _a = this.vertices; _i < _a.length; _i++) {
            var p = _a[_i];
            // Keep position the same
            p.oldPosition.set(p.position.x, p.position.y);
        }
    };
    return Furniture;
}(Body));
