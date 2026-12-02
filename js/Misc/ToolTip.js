/**
 * Manages temporary tooltip messages using a reusable pool of span elements.
 */
export class ToolTip {
    /**
     * Creates a ToolTip instance and initializes its span element pool.
     *
     * @param {HTMLElement} element - The container element for tooltip messages.
     * @param {number} [duration=2000] - Time in milliseconds before the tooltip disappears.
     * @param {number} [poolSize=5] - Maximum number of messages that can be displayed simultaneously.
     */
    constructor(element, duration = 2000, poolSize = 5) {
        this.element = element;
        this.duration = duration;
        this.timeout = null;

        this.spanPool = [];

        for (let i = 0; i < poolSize; i++) {
            const span = document.createElement("span");

            this.element.appendChild(span);
            this.spanPool.push(span);
        }
    }

    /**
     * Displays an array of messages and resets the fade-out timer.
     *
     * @param {{text: string, color: string}[]} messages - Messages containing display text and text color.
     */
    show(messages) {
        clearTimeout(this.timeout);

        messages.forEach((message, i) => {
            const span = this.spanPool[i];
            if (!span) return;

            span.textContent = message.text;
            span.style.color = message.color;
            span.style.display = "inline";
        });

        for (let i = messages.length; i < this.spanPool.length; i++) {
            this.spanPool[i].style.display = "none";
        }

        this.element.classList.add("visible");

        this.timeout = setTimeout(() => {
            this.element.classList.remove("visible");
        }, this.duration);
    }
}