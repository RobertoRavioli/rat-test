import * as THREE from "../../libs/three/three.module.js";

/**
 * Manages floating text objects in the scene.
 */
export class FloatingTextManager {
    /**
     * Creates a floating text manager.
     *
     * @param {THREE.Scene} scene - The scene to add floating text objects to.
     */
    constructor(scene) {
        this.scene = scene;
        this.textObjects = [];
    }

    /**
     * Creates floating text at a given position.
     *
     * @param {string} message - Text to display.
     * @param {string} color - CSS color of the text.
     * @param {Number} fontSize - CSS size of the text.
     * @param {THREE.Vector3} position - World position.
     */
    createText(message, color, fontSize, position) {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 128;

        const context = canvas.getContext("2d");

        context.font = `bold ${fontSize}px Arial`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillStyle = color;
        context.fillText(message, 256, 64);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        const geometry = new THREE.PlaneGeometry(4, 1);
        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            opacity: 1,
            depthWrite: false,
            side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.copy(position);
        this.scene.add(mesh);

        this.textObjects.push({
            mesh,
            elapsed: 0,
            duration: 2,
            floatSpeed: 1
        });
    }

    /**
     * Updates all floating text animations.
     *
     * @param {number} deltaTime - Time since last frame.
     * @param {THREE.Camera} camera - Active camera.
     */
    update(deltaTime, camera) {
        for (let i = this.textObjects.length - 1; i >= 0; i--) {
            const text = this.textObjects[i];
            text.elapsed += deltaTime;

            const progress = text.elapsed / text.duration;

            text.mesh.position.y += text.floatSpeed * deltaTime;
            text.mesh.quaternion.copy(camera.quaternion);
            text.mesh.material.opacity = 1 - progress;

            if (progress >= 1) {
                this.scene.remove(text.mesh);

                text.mesh.geometry.dispose();
                text.mesh.material.map.dispose();
                text.mesh.material.dispose();

                this.textObjects.splice(i, 1);
            }
        }
    }
}