import { GLTFLoader } from "../../libs/three/examples/jsm/loaders/GLTFLoader.js";

export class Cosmetics {
    static BONE_SLOTS = Object.freeze({
        HAT: "HatSlot",
        EYEWEAR: "EyewearSlot",
        L_THIGH: "L_ThighSlot"
    });

    static COSMETIC_TYPES = Object.freeze({
        PROPELLER_HAT: "propellerhat",
        POLARBEAR_HAT: "polarbearhat",
        HALO: "halo",
        GLASSES: "glasses",
        HEART_GLASSES: "heartglasses",
        THIGH_STRAP: "thighstrap"
    });

    constructor(character) {
        this.character = character;
        this.cosmetics = new Map();
        this.attachedCosmetics = new Map();

        this.propellerHatActive = false;
        this.propeller = null;
    }

    async initializeCosmetics() {
        const loader = new GLTFLoader();

        const propeller_hat = await loader.loadAsync( "../../../assets/models/Cosmetics/PropellerHat.glb");
        this.cosmetics.set(Cosmetics.COSMETIC_TYPES.PROPELLER_HAT, propeller_hat.scene);
        this.propeller = propeller_hat.scene.getObjectByName("Propeller");

        const polarbear_hat = await loader.loadAsync( "../../../assets/models/Cosmetics/PolarBearHat.glb");
        this.cosmetics.set(Cosmetics.COSMETIC_TYPES.POLARBEAR_HAT, polarbear_hat.scene);

        const halo = await loader.loadAsync( "../../../assets/models/Cosmetics/Halo.glb");
        this.cosmetics.set(Cosmetics.COSMETIC_TYPES.HALO, halo.scene);

        const glasses = await loader.loadAsync( "../../../assets/models/Cosmetics/Glasses.glb");
        this.cosmetics.set(Cosmetics.COSMETIC_TYPES.GLASSES, glasses.scene);

        const heart_glasses = await loader.loadAsync( "../../../assets/models/Cosmetics/HeartGlasses.glb");
        this.cosmetics.set(Cosmetics.COSMETIC_TYPES.HEART_GLASSES, heart_glasses.scene);

        const thigh_strap = await loader.loadAsync( "../../../assets/models/Cosmetics/ThighStrap.glb");
        this.cosmetics.set(Cosmetics.COSMETIC_TYPES.THIGH_STRAP, thigh_strap.scene);
    }

    getCharacterBones(character = this.character) {
        const bones = new Map();

        character.model.traverse((object) => {
            if (object.isBone) {
                bones.set(object.name, object);
            }
        });

        return bones;
    }

    attachCosmetic(boneName, cosmeticType, character = this.character) {
        const bone = character.getObjectByName(boneName);

        if (!bone) {
            console.warn(`Attachment point "${boneName}" not found.`);
            return null;
        }

        const template = this.cosmetics.get(cosmeticType);
        if (!template) {
            console.warn(`Cosmetic "${cosmeticType}" is not loaded.`);
            return null;
        }

        const cosmetic = template.clone(true);

        if (cosmeticType === Cosmetics.COSMETIC_TYPES.PROPELLER_HAT) {
            this.propellerHatActive = true;
            this.propeller = cosmetic.getObjectByName("Propeller"); 
        }

        bone.add(cosmetic);
        cosmetic.position.set(0, 0, 0);
        cosmetic.rotation.set(0, 0, 0);
        cosmetic.scale.set(1, 1, 1);

        this.attachedCosmetics.set(cosmeticType, cosmetic);

        return cosmetic;
    }

    detachCosmetic(cosmeticType) {
        const cosmetic = this.attachedCosmetics.get(cosmeticType);
        if (!cosmetic) return;

        if (cosmeticType === Cosmetics.COSMETIC_TYPES.PROPELLER_HAT) {
            this.propellerHatActive = false;
            this.propeller = null;
        }

        cosmetic.removeFromParent();
        this.attachedCosmetics.delete(cosmeticType);
    }

    update() {
        if (this.propellerHatActive && this.propeller) {
            this.propeller.rotation.y += 0.12; 
        }
    }
}