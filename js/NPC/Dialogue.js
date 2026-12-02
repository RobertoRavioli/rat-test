/**
 * Collection of predefined NPC dialogue sequences.
 * Each sequence contains an array of dialogue lines.
 */
export const Dialogues = Object.freeze({
    guide: Object.freeze([
        Object.freeze({
            name: "Guard",
            text: "I saw your fight with that rat just now.",
            color: "#ffffff"
        }),
        Object.freeze({
            name: "Guard",
            text: "You lowk suck at fighting lmaooo.",
            color: "#ffffff"
        }),
        Object.freeze({
            name: "Guard",
            text: "You might want to consider increasing your skill level.",
            color: "#ff5a5a"
        }),
        Object.freeze({
            name: "Guard",
            text: "I think it would benefit you greatly in your future fights!",
            color: "#ffffff"
        })
    ])
});

/**
 * Represents an individual dialogue line.
 *
 * @property {string} text - The dialogue text to display.
 * @property {string} [name] - The name of the character speaking.
 * @property {string} [color] - The color of the dialogue text.
 */

/**
 * Manages NPC dialogue sequences and automatically advances between lines.
 */
export class Dialogue {
    /**
     * Creates a Dialogue instance.
     *
     * @param {HTMLElement} nameElement - The element displaying the speaker's name.
     * @param {HTMLElement} textElement - The element displaying the dialogue text.
     */
    constructor(nameElement, textElement) {
        this.nameElement = nameElement;
        this.textElement = textElement;

        this.lines = [];
        this.currentLine = 0;
        this.active = false;

        this.lineDuration = 5;
        this.timer = 0;
    }

    /**
     * Starts a dialogue sequence and displays its first line.
     *
     * @param {DialogueLine[]} lines - The dialogue lines to display.
     */
    startDialogue(lines) {
        if (!lines || lines.length === 0) return;

        this.lines = lines;
        this.currentLine = 0;
        this.active = true;
        this.timer = 0;

        this.nameElement.parentElement.style.display = "block";

        this.showLine();
    }

    /**
     * Advances to the next dialogue line or ends the dialogue if no lines remain.
     */
    nextLine() {
        this.currentLine++;

        if (this.currentLine >= this.lines.length) {
            this.endDialogue();
            return;
        }

        this.timer = 0;
        this.showLine();
    }

    /**
     * Displays the current dialogue line, using default values when optional properties are missing.
     */
    showLine() {
        const line = this.lines[this.currentLine];

        this.nameElement.textContent = line.name ?? "Unknown";
        this.textElement.textContent = line.text;
        this.textElement.style.color = line.color ?? "#ffffff";
    }

    /**
     * Ends the current dialogue and resets its state.
     */
    endDialogue() {
        this.active = false;
        this.lines = [];
        this.currentLine = 0;
        this.timer = 0;

        this.nameElement.parentElement.style.display = "none";
    }

    /**
     * Updates the dialogue timer and automatically advances when a line expires.
     *
     * @param {number} deltaTime - Time elapsed since the previous frame, in seconds.
     */
    update(deltaTime) {
        if (!this.active) return;

        this.timer += deltaTime;

        if (this.timer >= this.lineDuration) {
            this.nextLine();
        }
    }
}