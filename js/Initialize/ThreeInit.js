import * as THREE from "../../libs/three/three.module.js";
import { createCamera } from "./Camera.js";
import { createRenderer, resizeRenderer } from "./Renderer.js";
import { createLighting } from "./Lighting.js";
import { createBackground } from "./Background.js";

/**
 * Initializes the main Three.js scene and its supporting systems.
 *
 * @file ThreeInit.js
 *
 * @param {HTMLElement} container - HTML element where the renderer's canvas is added.
 *
 * @returns {{
 *     scene: THREE.Scene,
 *     renderer: THREE.WebGLRenderer,
 *     composer: EffectComposer,
 *     bloomPass: UnrealBloomPass,
 *     renderPass: RenderPass,
 *     camera: THREE.PerspectiveCamera,
 *     ambientLight: THREE.AmbientLight,
 *     background: THREE.Mesh
 * }} The initialized Three.js systems.
 */
export function initializeThree(container) {
    const scene = new THREE.Scene();
    const camera = createCamera();
    scene.add(camera);
    const { renderer, composer, bloomPass, renderPass } = createRenderer(container, scene, camera);
    const ambientLight = createLighting(scene);
    const background = createBackground(scene);
    
    window.addEventListener("resize", () => {
        resizeRenderer(renderer, composer, camera, container);
    });

    // Cache assets
    THREE.Cache.enabled = true;

    return {
        scene,
        renderer,
        composer,
        bloomPass,
        renderPass,
        camera,
        ambientLight,
        background
    };
}