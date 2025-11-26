/// <reference path="couch.d.ts" />

interface FurnitureConfig {
    type: string;
    width: number;
    height: number;
    mass: number;
    color: string;
}

const furnitureConfigs: { [key: string]: FurnitureConfig } = {
    table: { type: 'table', width: 120, height: 80, mass: 50, color: '#8B4513' },
    chair: { type: 'chair', width: 60, height: 80, mass: 20, color: '#A0522D' },
    tvStand: { type: 'tvStand', width: 150, height: 60, mass: 40, color: '#654321' },
    bookshelf: { type: 'bookshelf', width: 100, height: 150, mass: 30, color: '#DEB887' },
    coffeeTable: { type: 'coffeeTable', width: 80, height: 40, mass: 25, color: '#CD853F' },
    vase: { type: 'vase', width: 30, height: 60, mass: 10, color: '#FF69B4' }
};

class Furniture extends Body {
    type: string;
    width: number;
    height: number;
    rotation: number;
    scale: number;
    color: string;
    selected: boolean;

    constructor(type: string, x: number = 0, y: number = 0) {
        const config = furnitureConfigs[type];
        super(config.mass);
        this.type = type;
        this.width = config.width;
        this.height = config.height;
        this.rotation = 0;
        this.scale = 1;
        this.color = config.color;
        this.selected = false;

        // Create vertices for the furniture
        this.createVertices(x, y);
    }

    private createVertices(x: number, y: number) {
        const halfWidth = this.width * 0.5 * this.scale;
        const halfHeight = this.height * 0.5 * this.scale;

        // Create four corner vertices
        new Point(this, x - halfWidth, y - halfHeight);
        new Point(this, x + halfWidth, y - halfHeight);
        new Point(this, x + halfWidth, y + halfHeight);
        new Point(this, x - halfWidth, y + halfHeight);

        // Create boundaries (edges)
        for (let i = 0; i < 4; ++i) {
            const p0 = this.vertices[i];
            const p1 = this.vertices[(i + 1) % 4];
            new Constraint(this, p0, p1, 0, true);
        }

        // Create internal constraints for rigidity
        new Constraint(this, this.vertices[0], this.vertices[2], 0.01);
        new Constraint(this, this.vertices[1], this.vertices[3], 0.01);
    }

    rotate(angle: number) {
        this.rotation += angle;
        const center = this.center;

        // Rotate all vertices around the center
        for (let p of this.vertices) {
            const dx = p.position.x - center.x;
            const dy = p.position.y - center.y;
            const newX = dx * Math.cos(angle) - dy * Math.sin(angle) + center.x;
            const newY = dx * Math.sin(angle) + dy * Math.cos(angle) + center.y;
            p.position.set(newX, newY);
            p.oldPosition.set(newX, newY);
        }

        this.boundingBox();
    }

    scaleBy(factor: number) {
        this.scale *= factor;
        const center = this.center;

        // Scale all vertices around the center
        for (let p of this.vertices) {
            const dx = p.position.x - center.x;
            const dy = p.position.y - center.y;
            const newX = center.x + dx * factor;
            const newY = center.y + dy * factor;
            p.position.set(newX, newY);
            p.oldPosition.set(newX, newY);
        }

        this.boundingBox();
    }

    setPosition(x: number, y: number) {
        const center = this.center;
        const dx = x - center.x;
        const dy = y - center.y;

        // Move all vertices
        for (let p of this.vertices) {
            p.position.x += dx;
            p.position.y += dy;
            p.oldPosition.x += dx;
            p.oldPosition.y += dy;
        }

        this.boundingBox();
    }

    paint(context: CanvasRenderingContext2D) {
        context.beginPath();

        // Draw the furniture
        const p0 = this.positions[0];
        context.moveTo(p0.x, p0.y);
        for (let i = 1; i < this.positions.length; ++i) {
            const p = this.positions[i];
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
            const center = this.center;
            const handleRadius = 15;
            const handleX = center.x + (this.width * 0.5 + handleRadius) * Math.cos(this.rotation);
            const handleY = center.y + (this.width * 0.5 + handleRadius) * Math.sin(this.rotation);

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
    }

    // Override integrate to make furniture static
    integrate() {
        // Furniture is static, so don't apply gravity or movement
        for (let p of this.vertices) {
            // Keep position the same
            p.oldPosition.set(p.position.x, p.position.y);
        }
    }
}
