import * as THREE from "../../libs/three/three.module.js";

export class HealthBar {
    constructor(scene, width = 1.2, height = 0.12) {
        this.width = width;
        this.height = height;
        this.group = new THREE.Group();

        const backgroundGeometry = new THREE.PlaneGeometry(width, height);
        const backgroundMaterial = new THREE.MeshBasicMaterial({
            color: 0x222222,
            side: THREE.DoubleSide
        });

        this.background = new THREE.Mesh(
            backgroundGeometry,
            backgroundMaterial
        );

        const fillGeometry = new THREE.PlaneGeometry(width, height);
        const fillMaterial = new THREE.MeshBasicMaterial({
            color: 0x33dd55,
            side: THREE.DoubleSide
        });

        this.fill = new THREE.Mesh(fillGeometry, fillMaterial);
        this.fill.position.x = 0;
        this.fill.position.z = 0.01;

        this.group.add(this.background);
        this.group.add(this.fill);

        scene.add(this.group);
    }

    /**
     * Updates the health bar's fill.
     * 
     * @param {number} percentage - Health percentage (0-1).
     */
    setHealth(percentage) {
        percentage = THREE.MathUtils.clamp(percentage, 0, 1);

        this.fill.scale.x = percentage;
        this.fill.position.x = -(this.width * (1 - percentage)) / 2;
    }

    /**
     * Positions the health bar above its target.
     * 
     * @param {THREE.Vector3} position
     */
    updatePosition(position) {
        this.group.position.copy(position);
    }

    /**
     * Makes the health bar face the camera.
     * 
     * @param {THREE.Camera} camera
     */
    updateRotation(camera) {
        this.group.quaternion.copy(camera.quaternion);
    }

    dispose(scene) {
        scene.remove(this.group);

        this.background.geometry.dispose();
        this.background.material.dispose();

        this.fill.geometry.dispose();
        this.fill.material.dispose();
    }
}