import * as THREE from "../../libs/three/three.module.js";

/**
 * Displays text in a camera-facing billboard.
 */
export class Billboard {
    /**
     * Creates a text billboard.
     * 
     * @param {THREE.Camera} camera - The camera viewing the billboard.
     * @param {THREE.Vector3} position - The billboard's world position.
     * @param {string} message - The text to display.
     * @param {number} fontSize - The text font size.
     */
    constructor(camera, parent, position, message, fontSize = 32) {
        this.camera = camera;

        this.canvas = document.createElement("canvas");
        this.context = this.canvas.getContext("2d");

        this.fontSize = fontSize;
        this.message = message;

        this.texture = new THREE.CanvasTexture(this.canvas);

        const material = new THREE.SpriteMaterial({
            map: this.texture,
            transparent: true,
            depthTest: true
        });

        this.sprite = new THREE.Sprite(material);
        this.sprite.position.copy(position);
        this.sprite.position.add(new THREE.Vector3(0, 0.4, 0));

        parent.add(this.sprite);

        this.updateText();
    }

    /**
     * Updates the billboard's displayed text.
     */
    updateText() {
        const ctx = this.context;
        ctx.font = `bold ${this.fontSize}px Arial`;

        const resolution = 2
        const width = Math.ceil(ctx.measureText(this.message).width);
        const height = this.fontSize;

        this.canvas.width = width * resolution;
        this.canvas.height = height * resolution;
        ctx.scale(resolution, resolution);

        ctx.font = `bold ${this.fontSize}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "white";
        ctx.fillText(this.message, width / 2, height / 2);

        this.texture.needsUpdate = true;
        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.minFilter = THREE.LinearMipmapLinearFilter;
        this.texture.magFilter = THREE.LinearFilter;
        this.texture.generateMipmaps = true;

        this.sprite.scale.set(width / 100, height / 100, 1);
    }

    /**
     * Changes the displayed message.
     * 
     * @param {string} message - The new message.
     */
    setMessage(message) {
        this.message = message;
        this.updateText();
    }

    /**
     * Updates the billboard.
     */
    update() {
        this.sprite.quaternion.copy(this.camera.quaternion);
    }

    /**
     * Removes the billboard and disposes its resources.
     */
    dispose() {
        this.sprite.parent?.remove(this.sprite);
        this.texture.dispose();
        this.sprite.material.dispose();
    }
}