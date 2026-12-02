export class EyeController {
    constructor(model) {
        this.eyelid = model.getObjectByName("eyelid");

        this.blinkSpeed = 0.5;
        this.openDuration = 5;

        this.timer = 0;
        this.isBlinking = false;
        this.blinkProgress = 0;

        this.openPosition = this.eyelid.position.y;
        this.blinkDistance = 1;
    }

    update(deltaTime) {
        this.timer += deltaTime;

        if (!this.isBlinking) {
            if (this.timer >= this.openDuration) {
                this.isBlinking = true;
                this.timer = 0;
            }

            return;
        }

        this.blinkProgress += deltaTime / this.blinkSpeed;

        const progress = this.blinkProgress <= 0.5
            ? this.blinkProgress * 2
            : (1 - this.blinkProgress) * 2;

        this.eyelid.position.y = this.openPosition - progress * this.blinkDistance;

        if (this.blinkProgress >= 1) {
            this.isBlinking = false;
            this.blinkProgress = 0;
            this.timer = 0;
            this.eyelid.position.y = this.openPosition;
        }
    }
}