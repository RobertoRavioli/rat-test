import * as THREE from "../../libs/three/three.module.js";
import { HealthBar } from "./HealthBar.js";

export class Rat {
    constructor(rat, scene, hp = 1500) {
        this.model = rat;
        this.scene = scene;
        this.hp = hp;
        this.maxHp = hp;

        this.healthBar = new HealthBar(scene);
        this.healthBarOffset = new THREE.Vector3(0, 1.5, 0);
        this.healthBar.setHealth(1);
    }

    damage(amount = 10) {
        this.hp -= amount;
        if (this.hp < 0) {
            this.scene.remove(this.model)
            this.scene.remove(this.healthBar.group);
        }

        this.healthBar.setHealth(this.hp / this.maxHp);
    }

    update(camera) {
        const position = this.model.position.clone().add(this.healthBarOffset);
        this.healthBar.updatePosition(position);
        this.healthBar.updateRotation(camera);
    }
}