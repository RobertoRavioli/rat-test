import { Dialogue, Dialogues } from "./Dialogue.js";
import { NPCAnimation } from "./NPCAnimation.js";

/**
 * Coordinates NPC animations, dialogue, and player interactions.
 */
export class NPCController {
    /**
     * Creates an NPCController and initializes its animation and dialogue systems.
     *
     * @param {THREE.Object3D} npc - The NPC model being controlled.
     */
    constructor(npc) {
        this.npc = npc;

        this.animation = new NPCAnimation(npc);
        this.dialogue = new Dialogue(
            document.getElementById("dialogueName"),
            document.getElementById("dialogueText")
        );

        this.interactions = {
            guide: {
                animation: "Dance",
                dialogue: Dialogues.guide
            },
            guide2: {
                animation: "Dance2",
                dialogue: Dialogues.guide
            }
        };
    }

    /**
     * Plays an NPC interaction, including its associated animation and dialogue.
     *
     * @param {string} type - The interaction identifier.
     */
    playInteraction(type) {
        const interaction = this.interactions[type];
        if (!interaction) return;

        this.dialogue.startDialogue(interaction.dialogue);
        this.animation.play(interaction.animation, true);
    }

    /**
     * Updates the NPC dialogue and animation systems.
     * Returns the NPC to its idle animation when dialogue ends.
     *
     * @param {number} deltaTime - Time elapsed since the previous frame, in seconds.
     */
    update(deltaTime) {
        const wasActive = this.dialogue.active;

        this.dialogue.update(deltaTime);

        if (wasActive && !this.dialogue.active) {
            this.animation.playIdle();
        }

        this.animation.update(deltaTime);
    }
}