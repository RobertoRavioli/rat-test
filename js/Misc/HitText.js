import * as THREE from "../../libs/three/three.module.js";
import { FloatingTextManager } from "../Events/FloatingTextManager.js";

/**
 * Handles hit and miss messages, including floating damage text
 * and callbacks for successful or unsuccessful hits.
 */
export class HitMessage {
    /**
     * Creates a HitMessage instance.
     *
     * @param {THREE.Scene} scene - The scene used to display floating text.
     * @param {THREE.Camera} camera - The camera used to orient floating text.
     */
    constructor(scene, camera) {
        this.floatingTextManager = new FloatingTextManager(scene);
        this.camera = camera;
    }

    /**
     * Randomly determines whether an attack hits.
     *
     * @returns {boolean} True if the attack hits; otherwise, false.
     */
    calculateHit() {
        return Math.random() < 0.10;
    }

    /**
     * Displays a hit or miss message at a specified position.
     * Executes the corresponding callback based on the result.
     *
     * @param {THREE.Vector3} position - The position where the message appears.
     * @param {boolean} hit - Whether the attack successfully hit.
     * @param {Function} [onSuccess] - Callback executed when the attack hits.
     * @param {Function} [onFailure] - Callback executed when the attack misses.
     * @param {number} [offsetX=0] - Horizontal position offset.
     * @param {number} [offsetY=0] - Vertical position offset.
     * @param {number} [offsetZ=0] - Depth position offset.
     */
    displayHitMessage(position, hit, onSuccess, onFailure, offsetX = 0, offsetY = 0, offsetZ = 0) {
        this.floatingTextManager.createText(
            hit ? "200" : "Missed",
            hit ? "#ff3434" : "#bebebe",
            70,
            new THREE.Vector3(
                position.x + offsetX,
                position.y + offsetY,
                position.z + offsetZ
            )
        );

        if (hit) onSuccess?.();
        else onFailure?.();
    }

    /**
     * Updates the floating text animations.
     *
     * @param {number} deltaTime - Time elapsed since the previous frame, in seconds.
     */
    update(deltaTime) {
        this.floatingTextManager.update(deltaTime, this.camera);
    }
}