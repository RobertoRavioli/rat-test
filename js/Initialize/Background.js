import * as THREE from "../../libs/three/three.module.js";

/**
 * Creates the background sphere and loads its texture.
 * 
 * @file background.js
 *
 * @param {THREE.Scene} scene - The three.js scene
 *
 * @returns {THREE.Mesh} The background sphere.
 *
 */
export function createBackground(scene) {
    const loader = new THREE.TextureLoader();

    const texture = loader.load(
        "./assets/images/Sky.png"
    );

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.mapping = THREE.EquirectangularReflectionMapping;

    scene.environment = texture;

    const geometry = new THREE.SphereGeometry(400, 32, 16);
    geometry.scale(-1, 1, 1);

    const material = new THREE.MeshBasicMaterial({
        map: texture, color: new THREE.Color(0x333333).multiplyScalar(15)
    });
    const sphere = new THREE.Mesh(geometry, material);

    scene.add(sphere);

    return sphere;
}