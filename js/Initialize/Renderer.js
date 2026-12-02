import * as THREE from "../../libs/three/three.module.js";
import { EffectComposer } from "../../libs/three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "../../libs/three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "../../libs/three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "../../libs/three/examples/jsm/postprocessing/OutputPass.js";
import { SMAAPass } from "../../libs/three/examples/jsm/postprocessing/SMAAPass.js";

/**
 * Creates and configures the renderer and post-processing pipeline.
 *
 * @file renderer.js
 *
 * @param {HTMLElement} container - The element containing the renderer.
 * @param {THREE.Scene} scene - The scene to render.
 * @param {THREE.Camera} camera - The camera used to render the scene.
 *
 * @returns {{
 *     renderer: THREE.WebGLRenderer,
 *     composer: EffectComposer,
 *     bloomPass: UnrealBloomPass,
 *     renderPass: RenderPass
 * }} The initialized renderer, post-processing composer, bloom pass, and render pass.
 */
export function createRenderer(container, scene, camera) {
    const renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.3;

    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(container.clientWidth, container.clientHeight),
        0.2,
        0.2,
        1.5
    );
    composer.addPass(bloomPass);

    const smaaPass = new SMAAPass(
        container.clientWidth * renderer.getPixelRatio(),
        container.clientHeight * renderer.getPixelRatio()
    );
    composer.addPass(smaaPass);
    
    composer.addPass(new OutputPass());

    return { renderer, composer, bloomPass };
}

/**
 * Resizes the renderer and post-processing pipeline.
 *
 * @file renderer.js
 * 
 * @param {THREE.WebGLRenderer} renderer - The renderer.
 * @param {EffectComposer} composer - The post-processing composer.
 * @param {EffectComposer} camera - The post-processing composer.
 * @param {THREE.Camera} camera - The camera used to render the scene.
*/
export function resizeRenderer(renderer, composer, camera, container) {
    const width = container.clientWidth;
    const height = container.clientHeight;

    renderer.setSize(width, height);
    composer.setSize(width, height);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
}