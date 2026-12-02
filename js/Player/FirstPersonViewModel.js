import * as THREE from "../../libs/three/three.module.js";
import { loadModel } from "../Core/LoadSceneModels.js";
import { applyToonMaterial } from "../Shaders/ToonShader.js";

/**
 * Manages first-person hand rendering, positioning, and animations.
 * Attaches the hand model to the camera so it follows the player's view.
 */
export class FirstPersonViewModel {
    /**
     * Creates a FirstPersonViewModel instance.
     *
     * @param {THREE.PerspectiveCamera} camera - The camera the hand model is attached to.
     */
    constructor(camera) {
        this.camera = camera;
        this.model = null;
        this.mixer = null;

        this.actions = {};
        this.idleAction = null;
        this.activeAction = null;

        this.offset = new THREE.Vector3(0, -3, -0.5);
        this.scale = 5.5;
        this.rotation = new THREE.Euler(Math.PI / 7, Math.PI, 0);

        this.onAnimationFinished = (event) => this.handleAnimationFinished(event);
    }

    /**
     * Loads the hand model, configures its appearance, and initializes its animations.
     *
     * @returns {Promise<void>} Resolves when the model and animations are initialized.
     */
    async initialize() {
        this.model = await loadModel("../assets/models/Hands.glb");
        applyToonMaterial(this.model);

        this.model.scale.setScalar(this.scale);
        this.model.position.copy(this.offset);
        this.model.rotation.copy(this.rotation);

        this.model.traverse((object) => {
            if (!object.isMesh) return;

            object.frustumCulled = false;
            object.renderOrder = 10;
        });

        this.camera.add(this.model);

        const animations = this.model.animations || [];
        if (animations.length > 0) {
            this.mixer = new THREE.AnimationMixer(this.model);

            animations.forEach((clip) => {
                this.actions[clip.name] = this.mixer.clipAction(clip);
            });

            this.idleAction = this.actions["hands_idle"];
            this.fadeToAction(this.idleAction, 0, false);
            this.mixer.addEventListener("finished", this.onAnimationFinished);
        } else {
            console.warn("No animations found on Hands.glb");
        }
    }

    /**
     * Transitions from the current animation to another animation.
     *
     * @param {THREE.AnimationAction} action - The animation action to play.
     * @param {number} [fadeDuration=0.15] - Transition duration in seconds.
     * @param {boolean} [oneShot=true] - Whether the animation should play only once.
     * @param {number} [startTime=0] - Animation playback starting time in seconds.
     */
    fadeToAction(action, fadeDuration = 0.15, oneShot = true, startTime = 0) {
        if (!action || action === this.activeAction) return;

        action.reset();
        action.time = startTime;
        action.timeScale = 1.4;

        action.setLoop(oneShot ? THREE.LoopOnce : THREE.LoopRepeat);
        action.clampWhenFinished = oneShot;
        action.play();

        this.activeAction?.crossFadeTo(action, fadeDuration, false);
        this.activeAction = action;
    }

    /**
     * Returns to the idle animation when a one-shot animation finishes.
     *
     * @param {THREE.Event} event - Animation mixer event containing the finished action.
     */
    handleAnimationFinished(event) {
        if (event.action !== this.idleAction) {
            this.fadeToAction(this.idleAction, 0.25, false);
        }
    }

    /**
     * Plays an animation by its name.
     *
     * @param {string} name - Name of the animation to play.
     * @param {number} [fadeDuration=0.15] - Transition duration in seconds.
     * @param {boolean} [oneShot=true] - Whether the animation should play only once.
     * @param {number} [startTime=0] - Animation playback starting time in seconds.
     */
    playAnimation(name, fadeDuration = 0.15, oneShot = true, startTime = 0) {
        const action = this.actions[name];
        if (!action || action.isRunning()) return;
        this.fadeToAction(action, fadeDuration, oneShot, startTime);
    }

    /**
     * Updates the animation mixer.
     *
     * @param {number} deltaTime - Time elapsed since the previous frame, in seconds.
     */
    update(deltaTime) {
        this.mixer?.update(deltaTime);
    }

    /**
     * Removes animation event listeners and cleans up model resources.
     */
    dispose() {
        this.mixer?.removeEventListener("finished", this.onAnimationFinished);
        if (this.model) this.camera.remove(this.model);
        this.mixer?.stopAllAction();
    }
}