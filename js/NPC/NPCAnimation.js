import * as THREE from "../../libs/three/three.module.js";

/**
 * Manages NPC animations, including animation transitions and idle behavior.
 */
export class NPCAnimation {
    /**
     * Creates an NPCAnimation instance and initializes its available animations.
     *
     * @param {THREE.Object3D} npc - The NPC model containing the animation clips.
     */
    constructor(npc) {
        this.npc = npc;

        this.mixer = new THREE.AnimationMixer(npc);
        this.animations = new Map();

        this.currentAction = null;
        this.idleAnimation = "Idle";

        this.fadeDuration = 0.3;

        this.loadAnimations();

        this.mixer.addEventListener("finished", (event) => {
            if (event.action === this.currentAction) {
                this.playIdle();
            }
        });

        this.playIdle();
    }

    /**
     * Loads the NPC's animation clips into the animation map.
     */
    loadAnimations() {
        for (const clip of this.npc.animations ?? []) {
            this.animations.set(
                clip.name,
                this.mixer.clipAction(clip)
            );
        }
    }

    /**
     * Plays an animation with a transition from the current animation.
     *
     * @param {string} name - The name of the animation to play.
     * @param {boolean} [loop=false] - Whether the animation should repeat continuously.
     */
    play(name, loop = false) {
        const nextAction = this.animations.get(name);

        if (!nextAction) {
            console.warn(`Animation "${name}" not found.`);
            return;
        }

        if (this.currentAction === nextAction) return;

        nextAction.reset();
        nextAction.setLoop(
            loop ? THREE.LoopRepeat : THREE.LoopOnce,
            loop ? Infinity : 1
        );
        nextAction.clampWhenFinished = !loop;
        nextAction.fadeIn(this.fadeDuration);
        nextAction.play();

        this.currentAction?.fadeOut(this.fadeDuration);
        this.currentAction = nextAction;
    }

    /**
     * Plays the default idle animation on repeat.
     */
    playIdle() {
        this.play(this.idleAnimation, true);
    }

    /**
     * Updates the animation mixer.
     *
     * @param {number} deltaTime - Time elapsed since the previous frame, in seconds.
     */
    update(deltaTime) {
        this.mixer.update(deltaTime);
    }
}