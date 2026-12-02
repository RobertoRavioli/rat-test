export class Stats {
    constructor() {
        this.hit = 0;
        this.missed = 0;

        this.elements = {
            hit: document.getElementById("stat-hit"),
            missed: document.getElementById("stat-missed"),
            total: document.getElementById("stat-total"),
            percentage: document.getElementById("stat-percentage")
        };

        this.updateDisplay();
    }

    incrementHit() {
        this.hit++;
        this.updateDisplay();
    }

    incrementMissed() {
        this.missed++;
        this.updateDisplay();
    }

    updateDisplay() {
        const total = this.hit + this.missed;
        const percentage = total > 0 ? (this.hit / total) * 100 : 0;

        this.elements.hit.textContent = this.hit;
        this.elements.missed.textContent = this.missed;
        this.elements.total.textContent = total;
        this.elements.percentage.textContent = `${percentage.toFixed(1)}%`;

        const red = Math.round(255 * (1 - percentage / 100));
        const green = Math.round(255 * (percentage / 100));

        this.elements.percentage.style.color = `rgb(${red}, ${green}, 0)`;
    }
}