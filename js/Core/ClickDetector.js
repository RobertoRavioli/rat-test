import { raycast } from "./RayCaster.js";

/**
 * Manages click detection for 3D objects.
 */
export class ClickDetector {
    /**
     * Creates a click detector.
     *
     * @param {THREE.WebGLRenderer} renderer - The WebGL renderer.
     * @param {THREE.PerspectiveCamera} camera - The perspective camera.
     * @param {PointerLockControls|null} [controls=null] - Optional pointer lock controls.
     */
    constructor(renderer, camera, controls = null) {
        this.renderer = renderer;
        this.camera = camera;
        this.controls = controls;

        this.targets = [];

        this.onClick = this.onClick.bind(this);
        this.renderer.domElement.addEventListener("click", this.onClick);
    }

    /**
     * Registers an object for click detection.
     * 
     * @param {THREE.Object3D} object
     * @param {Function} callback
     */
    add(object, callback) {
        this.targets.push({ object, callback });
    }

    /**
     * Removes an object from click detection.
     * 
     * @param {THREE.Object3D} object
     */
    remove(object) {
        this.targets = this.targets.filter(
            target => target.object !== object
        );
    }

    /**
     * Handles click events.
     * 
     * @param {MouseEvent} event
     */
    onClick(event) {
        if (this.controls && !this.controls.isLocked) return;

        const objects = this.targets.map(target => target.object);

        const hits = raycast(
            event, this.camera, this.renderer, objects, this.controls?.isLocked ?? false
        );

        if (hits.length === 0) return;
        const hit = hits[0];

        // Find the registered object that owns the intersection.
        const target = this.targets.find(({ object }) =>
            object === hit.object ||
            object.getObjectById(hit.object.id) !== undefined
        );

        target?.callback(hit);
    }

    /**
     * Removes the click event listener.
     */
    dispose() {
        this.renderer.domElement.removeEventListener("click", this.onClick);
        this.targets = [];
    }
}