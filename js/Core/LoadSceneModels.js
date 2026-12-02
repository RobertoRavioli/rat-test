import { GLTFLoader } from "../../libs/three/examples/jsm/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

/**
 * Loads a 3D model asynchronously.
 *
 * @param {string} path - Path to the model.
 * 
 * @returns {Promise<THREE.Group>} Loaded model.
 */
export async function loadModel(path) {
    const gltf = await loader.loadAsync(path);

    const model = gltf.scene;
    model.animations = gltf.animations;

    model.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    return model;
}