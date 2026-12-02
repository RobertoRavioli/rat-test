import * as THREE from "../libs/three/three.module.js";
import { initializeThree } from "./Initialize/ThreeInit.js";
import { applyToonMaterial } from "./Shaders/ToonShader.js";
import { loadModel } from "./Core/LoadSceneModels.js";
import { ClickDetector } from "./Core/ClickDetector.js";
import { FirstPersonController } from "./Player/FirstPersonController.js";
import { NPCController } from "./NPC/NPCController.js";
import { Cosmetics } from "./NPC/CharacterCosmetics.js";
import { Rat } from "./Rat/Rat.js";
import { RatController } from "./Rat/RatController.js";
import { addTorchLights, updateTorchLights } from "./Misc/AddTorchLights.js";
import { HitMessage } from "./Misc/HitText.js";
import { ToolTip } from "./Misc/ToolTip.js";
import { Billboard } from "./Misc/TextBillboard.js";
import { EyeController } from "./Misc/EyeController.js";

const container = document.getElementById("gameContainer");
const timer = new THREE.Timer();

const { scene, renderer, composer, camera, lighting, background } = initializeThree(container);
camera.position.set(0, 8, 0);

const room = await loadModel("../assets/models/Room.glb");
scene.add(room);
const torchLights  = addTorchLights(room);
const eyeController = new EyeController(room);

const ratSpeed = 4;

const rat1Model = await loadModel("../assets/models/Rat.glb");
const rat1 = new Rat(rat1Model, scene);
scene.add(rat1.model);
const ratController1 = new RatController(
    rat1, { minX: -15, maxX: 15, minZ: -15, maxZ: 15 }, ratSpeed, 15
);

const rat2Model = await loadModel("../assets/models/Rat.glb");
const rat2 = new Rat(rat2Model, scene);
scene.add(rat2.model);
const ratController2 = new RatController(
    rat2, { minX: -15, maxX: 15, minZ: -15, maxZ: 15 }, ratSpeed, 15
);

const rat3Model = await loadModel("../assets/models/Rat.glb");
const rat3 = new Rat(rat3Model, scene);
scene.add(rat3.model);
const ratController3 = new RatController(
    rat3, { minX: -15, maxX: 15, minZ: -15, maxZ: 15 }, ratSpeed, 15
);

const npc = await loadModel("../assets/models/NPC.glb");
scene.add(npc);
applyToonMaterial(npc);
npc.scale.setScalar(5.5);
npc.position.set(-8, 0, -16);
const dialogueElement = document.getElementById("dialogueText");
const npcController = new NPCController(npc, dialogueElement);

const cosmetics = new Cosmetics(npc);
await cosmetics.initializeCosmetics();
cosmetics.attachCosmetic(Cosmetics.BONE_SLOTS.L_THIGH, Cosmetics.COSMETIC_TYPES.THIGH_STRAP);
cosmetics.attachCosmetic(Cosmetics.BONE_SLOTS.HAT, Cosmetics.COSMETIC_TYPES.HALO);
cosmetics.attachCosmetic(Cosmetics.BONE_SLOTS.EYEWEAR, Cosmetics.COSMETIC_TYPES.GLASSES);

const randomText = new HitMessage(scene, camera);
const toolTip = new ToolTip(document.getElementById("toolTip"), 2000);

const firstPersonController = new FirstPersonController(
    camera, renderer.domElement, randomText, toolTip
);
await firstPersonController.initialize();

const clickDetector = new ClickDetector(renderer, camera, firstPersonController.controls);

clickDetector.add(rat1.model, (hit) => {
    firstPersonController.registerAttackHit(hit, rat1);
});
clickDetector.add(rat2.model, (hit) => {
    firstPersonController.registerAttackHit(hit, rat2);
});
clickDetector.add(rat3.model, (hit) => {
    firstPersonController.registerAttackHit(hit, rat3);
});

clickDetector.add(npc, (_) => {
    npcController.playInteraction(Math.random() < 0.5 ? "guide" : "guide2");
});

let headBone = null;
npc.traverse((object) => {
    if (object.isBone && object.name === "J_Bip_C_Head") {
        headBone = object;
    }
});

const billboard = new Billboard(
    camera, headBone, new THREE.Vector3(0, 0, 0), "NPC: Guard", 9
);

function animate() {
    requestAnimationFrame(animate);
    timer.update();
    const deltaTime = timer.getDelta();

    randomText.update(deltaTime);
    updateTorchLights(torchLights, deltaTime);
    eyeController.update(deltaTime);
    billboard.update();

    ratController1.update(deltaTime, camera);
    ratController2.update(deltaTime, camera);
    ratController3.update(deltaTime, camera);

    npcController.update(deltaTime);

    firstPersonController.update(deltaTime);

    composer.render();
}

animate();