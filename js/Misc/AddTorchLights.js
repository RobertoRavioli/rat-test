import * as THREE from "../../libs/three/three.module.js";

/**
 * Adds point lights to the torch slots in a room.
 *
 * @param {THREE.Object3D} room - The room model containing the torch slots.
 * 
 * @returns {THREE.PointLight[]} The created torch lights.
 */
export function addTorchLights(room) {
    const torchSlots = ["TorchSlot1", "TorchSlot2", "TorchSlot3", "TorchSlot4"];
    const lights = [];

    for (const name of torchSlots) {
        const slot = room.getObjectByName(name);
        if (!slot) continue;

        const light = new THREE.PointLight(0xff8a32, 400, 100, 1.7);
        light.castShadow = true;
        light.shadow.mapSize.set(512, 512);
        light.shadow.camera.near = 0.5;
        light.shadow.camera.far = 100;
        light.shadow.bias = -0.001;
        light.shadow.normalBias = 0.02;

        slot.add(light);
        lights.push(light);
    }

    return lights;
}

/**
 * Animates the brightness of the torch lights.
 *
 * @param {THREE.PointLight[]} lights - The torch lights to animate.
 * @param {number} deltaTime - Time elapsed since the last frame.
 */
export function updateTorchLights(lights, deltaTime) {
    for (const light of lights) {
        const baseIntensity = 400;
        const flickerStrength = 185;

        const targetIntensity =
            baseIntensity + (Math.random() - 0.5) * flickerStrength * 2;

        light.intensity = THREE.MathUtils.lerp(
            light.intensity,
            targetIntensity,
            deltaTime * 8
        );
    }
}