import * as THREE from "../../libs/three/three.module.js";

/**
 * Controls rat movement by randomly selecting destinations within defined boundaries.
 * Handles movement and smooth rotation toward the current target.
 */
export class RatController {
    /**
     * Creates a RatController instance.
     *
     * @param {Rat} rat - The rat model being controlled.
     * @param {{minX: number, maxX: number, minZ: number, maxZ: number}} bounds - Movement boundaries.
     * @param {number} [speed=2] - Movement speed in units per second.
     * @param {number} [turnSpeed=5] - Rotation interpolation speed.
     */
    constructor(rat, bounds, speed = 2, turnSpeed = 5) {
        this.rat = rat;

        this.speed = speed;
        this.turnSpeed = turnSpeed;
        this.arrivalDistance = 0.3;
        this.bounds = bounds;

        this.target = new THREE.Vector3();
        this.direction = new THREE.Vector3();

        this.chooseTarget();
    }

    /**
     * Randomly selects a destination within the movement boundaries.
     */
    chooseTarget() {
        const { minX, maxX, minZ, maxZ } = this.bounds;

        this.target.set(
            THREE.MathUtils.randFloat(minX, maxX),
            this.rat.model.position.y,
            THREE.MathUtils.randFloat(minZ, maxZ)
        );
    }

    /**
     * Updates rat movement and smoothly rotates it toward its current destination.
     *
     * @param {number} deltaTime - Time elapsed since the previous frame, in seconds.
     * @param {THREE.PerspectiveCamera} camera - The perspective camera.
     */
    update(deltaTime, camera) {
        this.direction.subVectors(this.target, this.rat.model.position);
        this.direction.y = 0;

        const distance = this.direction.length();
        if (distance < this.arrivalDistance) {
            this.chooseTarget();
            return;
        }

        this.direction.normalize();

        const targetRotation = Math.atan2(
            this.direction.x,
            this.direction.z
        ) + Math.PI;

        const rotationDifference = Math.atan2(
            Math.sin(targetRotation - this.rat.model.rotation.y),
            Math.cos(targetRotation - this.rat.model.rotation.y)
        );

        this.rat.model.rotation.y += rotationDifference *
            (1 - Math.exp(-this.turnSpeed * deltaTime));

        const movement = Math.min(this.speed * deltaTime, distance);

        this.rat.model.position.addScaledVector(this.direction, movement);

        this.rat.update(camera);
    }
}