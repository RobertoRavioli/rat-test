import * as THREE from "../../libs/three/three.module.js";
import { PointerLockControls } from "../../libs/three/examples/jsm/controls/PointerLockControls.js";
import { FirstPersonViewModel } from "./FirstPersonViewModel.js";
import { Stats } from "../Misc/Stats.js";

/**
 * Handles first-person camera controls, player movement, combat input,
 * and first-person view model interactions.
 */
export class FirstPersonController {
    /**
     * Creates a first-person controller.
     *
     * @param {THREE.PerspectiveCamera} camera - The perspective camera.
     * @param {HTMLElement} domElement - The DOM element used for pointer lock.
     * @param {HitMessage} hitMessage - Handles hit and miss messages.
     * @param {ToolTip} toolTip - Displays combat-related tooltips.
     */
    constructor(camera, domElement, hitMessage, toolTip) {
        this.controls = new PointerLockControls(camera, domElement);
        this.direction = new THREE.Vector3();
        this.viewModel = new FirstPersonViewModel(camera, domElement);

        this.hitMessage = hitMessage;
        this.toolTip = toolTip;
        this.stat = new Stats();

        this.moveSpeed = 15;
        this.movement = {
            forward: false,
            backward: false,
            left: false,
            right: false
        };

        this.bounds = {
            minX: -28,
            maxX: 28,
            minZ: -19,
            maxZ: 19
        };

        this.isAttacking = false;
        this.attackCooldown = 1.0;
        this.attackHit = null;

        this.setupEvents();
    }

    /**
     * Initializes the first-person view model.
     *
     * @returns {Promise<void>} Resolves when the view model is initialized.
     */
    async initialize() {
        await this.viewModel.initialize();
    }

    /**
     * Registers keyboard and mouse event listeners for movement,
     * pointer lock, and attacking.
     */
    setupEvents() {
        document.addEventListener("keydown", (event) => {
            this.setMovement(event.code, true);
        });

        document.addEventListener("keyup", (event) => {
            this.setMovement(event.code, false);
        });

        this.controls.domElement.addEventListener("click", () => {
            this.controls.lock();
        });

        document.addEventListener("mousedown", (event) => {
            if (event.button !== 0) return;
            this.attack();
        });
    }

    /**
     * Updates movement input based on keyboard events.
     *
     * @param {string} key - The keyboard event code.
     * @param {boolean} pressed - Whether the key is currently pressed.
     */
    setMovement(key, pressed) {
        switch (key) {
            case "KeyW": this.movement.forward = pressed; break;
            case "KeyS": this.movement.backward = pressed; break;
            case "KeyA": this.movement.left = pressed; break;
            case "KeyD": this.movement.right = pressed; break;
        }
    }

    /**
     * Clamps the camera position within the defined movement boundaries.
     */
    checkBoundaries() {
        const position = this.controls.object.position;

        position.x = THREE.MathUtils.clamp(
            position.x,
            this.bounds.minX,
            this.bounds.maxX
        );

        position.z = THREE.MathUtils.clamp(
            position.z,
            this.bounds.minZ,
            this.bounds.maxZ
        );
    }

    /**
     * Attempts to perform an attack and determines whether it hits.
     * Plays the corresponding animation and displays the result.
     */
    attack() {
        if (this.isAttacking || !this.controls.isLocked) return;
        this.isAttacking = true;
        this.attackHit = null;

        const hit = this.hitMessage.calculateHit();
        if (hit) {
            this.viewModel.playAnimation("hands_stab", 0.1);
        } else {
            const missAnimation = Math.random() < 0.5 ? "hands_miss1" : "hands_miss2";
            this.viewModel.playAnimation(missAnimation, 0.1, true);
        }

        setTimeout(() => {
            if (this.attackHit) {
                this.hitMessage.displayHitMessage(
                    this.attackHit.point,
                    hit,
                    () => {
                        this.flashRed(this.attackHit.object);
                        this.attackHit.rat.damage(200);
                        this.stat.incrementHit();
                    },
                    () => {
                        this.toolTip.show([
                            { text: "Skill level ", color: "#ffffff" },
                            { text: "too low", color: "#ff5151" },
                            { text: ", consider ", color: "#ffffff" },
                            { text: "raising your level ", color: "#78ff3e" },
                            { text: "to increase the odds of the attack landing.", color: "#ffffff" }
                        ]);
                        this.stat.incrementMissed();
                    },
                    0, 0.5, 0
                );
            }
        }, 400);

        setTimeout(() => {
            this.isAttacking = false;
            this.attackHit = null;
        }, this.attackCooldown * 150);
    }

    /**
     * Registers a raycast hit during an active attack.
     *
     * @param {THREE.Intersection} hit - Raycast intersection information.
     * @param {Rat} rat - The attacked rat.
     */
    registerAttackHit(hit, rat) {
        if (!this.isAttacking || this.attackHit) return;
        this.attackHit = { ...hit, rat };
    }

    /**
     * Temporarily applies a red tint to the hit model to indicate damage.
     *
     * @param {THREE.Object3D} mesh - The mesh belonging to the model being hit.
     */
    flashRed(mesh) {
        if (!mesh?.isMesh) return;

        let model = mesh;
        while (model.parent && model.parent.type !== "Scene") {
            model = model.parent;
        }

        const originalMaterials = [];

        model.traverse((child) => {
            if (!child.isMesh) return;

            const originalMaterial = child.material;
            const tintedMaterial = originalMaterial.clone();
            tintedMaterial.color.set(0xaa0000);
            tintedMaterial.emissive.set(0xaa0000);
            tintedMaterial.emissiveIntensity = 1;

            child.material = tintedMaterial;

            originalMaterials.push({
                mesh: child,
                originalMaterial,
                tintedMaterial
            });
        });

        setTimeout(() => {
            originalMaterials.forEach(({ mesh, originalMaterial, tintedMaterial }) => {
                mesh.material = originalMaterial;
                tintedMaterial.dispose();
            });
        }, 200);
    }

    /**
     * Locks the mouse pointer.
     */
    lock() {
        this.controls.lock();
    }

    /**
     * Unlocks the mouse pointer.
     */
    unlock() {
        this.controls.unlock();
    }

    /**
     * Disposes of the first-person view model and its associated resources.
     */
    dispose() {
        this.viewModel.dispose();
    }

    /**
     * Updates player movement and view model animations.
     *
     * @param {number} deltaTime - Time elapsed since the previous frame, in seconds.
     */
    update(deltaTime) {
        if (!this.controls.isLocked) return;

        this.direction.set(
            Number(this.movement.right) - Number(this.movement.left),
            0,
            Number(this.movement.backward) - Number(this.movement.forward)
        );

        this.direction.normalize();

        this.controls.moveRight(
            this.direction.x * this.moveSpeed * deltaTime
        );
        this.controls.moveForward(
            -this.direction.z * this.moveSpeed * deltaTime
        );

        this.checkBoundaries();
        this.viewModel.update(deltaTime);
    }
}
