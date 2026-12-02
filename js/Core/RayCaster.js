import * as THREE from "../../libs/three/three.module.js";

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

/**
 * Casts a ray from the mouse position or screen center and detects intersections.
 *
 * @param {MouseEvent} event - The mouse click event.
 * @param {THREE.Camera} camera - The perspective camera.
 * @param {THREE.WebGLRenderer} renderer - The WebGL renderer.
 * @param {THREE.Object3D[]} objects - The objects to check for intersections.
 * @param {boolean} [pointerLocked=false] - Whether the pointer is currently locked.
 * 
 * @returns {THREE.Intersection[]} The detected intersections.
 */
export function raycast(event, camera, renderer, objects, pointerLocked = false) {
    if (pointerLocked) {
        mouse.set(0, 0);
    }
    else {
        const rect = renderer.domElement.getBoundingClientRect();

        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    raycaster.setFromCamera(mouse, camera);
    return raycaster.intersectObjects(objects, true);
}