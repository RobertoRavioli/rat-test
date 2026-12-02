import * as THREE from "../../libs/three/three.module.js";

// Creates a custom gradient texture used by MeshToonMaterial
// to determine how many discrete lighting shades are rendered.
const gradientMap = new THREE.DataTexture(
    new Uint8Array([
        40, 40, 40, 255, // Darkest shade
        130, 130, 130, 255, // Mid-tone shade
        255, 255, 255, 255 // Brightest shade
    ]),
    3, // Texture width: three distinct shades
    1, // Texture height: one row
    THREE.RGBAFormat
);

// Use nearest-neighbor sampling so the shades remain distinct
// instead of blending smoothly into one another.
gradientMap.minFilter = THREE.NearestFilter;
gradientMap.magFilter = THREE.NearestFilter;

// Disable mipmaps because this is a tiny, discrete shading texture.
gradientMap.generateMipmaps = false;

// Treat the texture as data rather than color information.
gradientMap.colorSpace = THREE.NoColorSpace;

// Tell Three.js that the texture is ready to be used.
gradientMap.needsUpdate = true;

/**
 * Applies a toon shader to the given model.
 *
 * @file ToonShader.js
 * 
 * @param {THREE.Object3D} model - The root object of the model to traverse.
 */
export function applyToonMaterial(model) {
    model.traverse((object) => {
        if (!object.isMesh) return;

        // Ignore the Gauntlet on the boss enemy
        const gauntletMaterials = ["GauntletBase", "GauntletCrescent", "GauntletCrystals"];
        const hasGauntletMaterial = (Array.isArray(object.material)
            ? object.material : [object.material]
        ).some(material => {
            if (material.name === "GauntletCrystals") {
                material.emissive?.set(0xff0000);
                material.emissiveIntensity = 4;
            }
            if (material.name === "GauntletCrescent") {
                material.emissive?.set(0x940a00);
                material.emissiveIntensity = 13;
            }
            return gauntletMaterials.includes(material.name);
        });
        if (hasGauntletMaterial) return;

        // Normalize materials for both single and array cases
        const materials = Array.isArray(object.material)
            ? object.material : [object.material];

        // Convert each original material into a toon-shaded material
        const toonMaterials = materials.map((material) => {
            const toonMaterial = new THREE.MeshToonMaterial({
                // Preserve the original material's name for identification
                name: material.name,

                // Preserve the base color and texture
                color: material.color ?? 0xffffff,
                map: material.map ?? null,

                // Preserve transparency and alpha-related settings
                alphaMap: material.alphaMap ?? null,
                transparent: material.transparent,
                opacity: material.opacity,
                alphaTest: material.alphaTest,

                // Preserve surface rendering and vertex color settings
                side: material.side,
                depthWrite: material.depthWrite,
                vertexColors: material.vertexColors,

                // Apply the custom three-level toon shading
                gradientMap
            });

            // Preserve the original emissive color, if available
            if (material.emissive) {
                toonMaterial.emissive.copy(material.emissive);
            }

            // Preserve emissive textures and their intensity
            toonMaterial.emissiveMap = material.emissiveMap ?? null;
            toonMaterial.emissiveIntensity =
                material.emissiveIntensity ?? 1;

            // Identify facial materials that need special transparency handling
            const isEyebrow = material.name.includes("FaceBrow");
            const isEyeHighlight = material.name.includes("EyeHighlight");
            const isEyeLine = material.name.includes("FaceEyeline");

            // Alpha testing discards pixels below the opacity threshold
            if (isEyebrow || isEyeHighlight || isEyeLine) {
                toonMaterial.transparent = true;
                toonMaterial.alphaTest = 0.1;

                // Prevent transparent details from writing to the depth buffer
                toonMaterial.depthWrite = false;
            }

            toonMaterial.needsUpdate = true;
            return toonMaterial;
        });

        // Restore the original material structure
        object.material = Array.isArray(object.material)
            ? toonMaterials : toonMaterials[0];
    });
}