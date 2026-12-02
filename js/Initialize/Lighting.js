import * as THREE from "../../libs/three/three.module.js";

/**
 * Creates an ambient light
 * 
 * @file lighting.js
 * 
 * @param {THREE.Scene} scene - The Three.js scene
 * 
 * @returns {THREE.AmbientLight} The ambient light
 *
 */
export function createLighting(scene) {
    const ambientLight = new THREE.AmbientLight(
        0xffab57, 5
    );
    scene.add(ambientLight);

    return ambientLight;
}