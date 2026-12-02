import * as THREE from "../../libs/three/three.module.js";

/**
 * Creates a perspective camera.
 * 
 * @file camera.js
 *
 * @returns {THREE.PerspectiveCamera} The perspective camera.
 *
 */
export function createCamera() {
    const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 2, 5);

    return camera;
}