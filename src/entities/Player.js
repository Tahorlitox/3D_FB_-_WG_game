import * as THREE from 'three';

export function createPlayer(color, type) {
    const playerGroup = new THREE.Group();

    // ==========================================
    // 1. CLASSIC VOXEL REPRESENTATION GROUP
    // ==========================================
    const voxelGroup = new THREE.Group();
    const voxelSize = 0.055;
    const boxGeo = new THREE.BoxGeometry(voxelSize, voxelSize, voxelSize);

    function addVoxel(parent, c, vx, vy, vz, emissiveInt = 0.3) {
        const mat = new THREE.MeshStandardMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: emissiveInt,
            roughness: 0.6,
            metalness: 0.1
        });
        const m = new THREE.Mesh(boxGeo, mat);
        m.position.set(vx * voxelSize, vy * voxelSize, vz * voxelSize);
        m.castShadow = true;
        m.receiveShadow = true;
        parent.add(m);
        return m;
    }

    const primaryColor = (type === 'fire') ? 0xFF8C00 : 0x00BFFF;
    const secondaryColor = (type === 'fire') ? 0xFF4500 : 0x1E90FF;
    const detailColor = (type === 'fire') ? 0xFFD700 : 0x87CEFA;
    const hairColor = (type === 'fire') ? 0xFF0000 : 0x1E90FF;

    const headGroup = new THREE.Group();
    headGroup.position.y = 1.35;

    for (let x = -2; x <= 2; x++) {
        for (let y = -2; y <= 2; y++) {
            for (let z = -2; z <= 2; z++) {
                if (Math.abs(x) === 2 && Math.abs(y) === 2 && Math.abs(z) === 2) continue;
                addVoxel(headGroup, detailColor, x, y, z, 0.4);
            }
        }
    }

    const eyeGeo = new THREE.BoxGeometry(0.12, 0.12, 0.04);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.12, 0.05, 0.13);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.12, 0.05, 0.13);
    headGroup.add(leftEye, rightEye);

    const leftPupil = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), pupilMat);
    leftPupil.position.set(-0.12, 0.05, 0.155);
    const rightPupil = leftPupil.clone();
    rightPupil.position.x = 0.12;
    headGroup.add(leftPupil, rightPupil);

    if (type === 'fire') {
        for (let x = -2; x <= 2; x++) {
            for (let z = -2; z <= 2; z++) {
                const height = 4 - (Math.abs(x) + Math.abs(z));
                for (let y = 3; y <= 3 + height; y++) {
                    addVoxel(headGroup, hairColor, x, y, z, 0.8);
                }
            }
        }
    } else {
        for (let x = -2; x <= 2; x++) {
            for (let y = 1; y <= 3; y++) {
                for (let z = -3; z <= 1; z++) {
                    if (z < -1 || y > 1 || Math.abs(x) > 1) {
                        addVoxel(headGroup, hairColor, x, y, z, 0.6);
                    }
                }
            }
        }
        for (let y = -2; y <= 1; y++) {
            addVoxel(headGroup, hairColor, 2, y, -3, 0.6);
            addVoxel(headGroup, hairColor, 2, y - 1, -4, 0.6);
        }
    }

    headGroup.rotation.y = Math.PI;
    voxelGroup.add(headGroup);

    const body = new THREE.Group();
    body.position.y = 0.75;
    for (let x = -3; x <= 3; x++) {
        for (let y = -4; y <= 4; y++) {
            for (let z = -2; z <= 2; z++) {
                let voxelColor = primaryColor;
                if (type === 'water') {
                    if (y < -2) voxelColor = secondaryColor;
                } else {
                    if (Math.abs(y) < 2 && Math.abs(x) < 2) voxelColor = secondaryColor;
                }
                addVoxel(body, voxelColor, x, y, z);
            }
        }
    }
    voxelGroup.add(body);

    const armL = new THREE.Group();
    armL.position.set(-0.35, 1.0, 0);
    for (let x = -1; x <= 1; x++) {
        for (let y = -5; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                const c = (y > -2) ? primaryColor : detailColor;
                addVoxel(armL, c, x, y, z);
            }
        }
    }
    voxelGroup.add(armL);

    const armR = new THREE.Group();
    armR.position.set(0.35, 1.0, 0);
    for (let x = -1; x <= 1; x++) {
        for (let y = -5; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                const c = (y > -2) ? primaryColor : detailColor;
                addVoxel(armR, c, x, y, z);
            }
        }
    }
    voxelGroup.add(armR);

    const legL = new THREE.Group();
    legL.position.set(-0.16, 0.35, 0);
    for (let x = -1; x <= 1; x++) {
        for (let y = -4; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                const c = (y > -2) ? secondaryColor : hairColor;
                addVoxel(legL, c, x, y, z);
            }
        }
    }
    voxelGroup.add(legL);

    const legR = new THREE.Group();
    legR.position.set(0.16, 0.35, 0);
    for (let x = -1; x <= 1; x++) {
        for (let y = -4; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {
                const c = (y > -2) ? secondaryColor : hairColor;
                addVoxel(legR, c, x, y, z);
            }
        }
    }
    voxelGroup.add(legR);
    playerGroup.add(voxelGroup);

    // ==========================================
    // 2. SMOOTH REALISTIC ELEMENTAL REPRESENTATION
    // ==========================================
    const realisticGroup = new THREE.Group();
    
    // Dynamic materials with pulsing emission
    let realBodyMat, realHeadMat, realHairMat;
    
    if (type === 'fire') {
        // Red-Orange glowing elemental
        realBodyMat = new THREE.MeshStandardMaterial({
            color: 0xff3b00,
            emissive: 0xff3b00,
            emissiveIntensity: 1.5,
            roughness: 0.1,
            metalness: 0.2
        });
        
        realHeadMat = new THREE.MeshStandardMaterial({
            color: 0xf97316,
            emissive: 0xf97316,
            emissiveIntensity: 1.2,
            roughness: 0.2
        });
        
        realHairMat = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xef4444,
            emissiveIntensity: 1.8,
            roughness: 0.1
        });
        
        // Sleek Capsule Body represent Fire core
        const bodyGeo = new THREE.ConeGeometry(0.35, 1.1, 16);
        const realBody = new THREE.Mesh(bodyGeo, realBodyMat);
        realBody.position.y = 0.55;
        realBody.castShadow = true;
        realBody.receiveShadow = true;
        realisticGroup.add(realBody);
        
        // Smooth head sphere
        const headGeo = new THREE.SphereGeometry(0.28, 16, 16);
        const realHead = new THREE.Mesh(headGeo, realHeadMat);
        realHead.position.y = 1.15;
        realHead.castShadow = true;
        realisticGroup.add(realHead);
        
        // Glowing Fire hair crown (overlapping small spheres)
        const hairGroup = new THREE.Group();
        hairGroup.position.set(0, 1.3, 0);
        for(let i=0; i<4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const hairSpike = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), realHairMat);
            hairSpike.position.set(Math.cos(angle)*0.15, 0.1, Math.sin(angle)*0.15);
            hairGroup.add(hairSpike);
        }
        const centerSpike = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), realHairMat);
        centerSpike.position.y = 0.25;
        hairGroup.add(centerSpike);
        realisticGroup.add(hairGroup);
        
        // Small glowing eyes
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a }); // bright neon yellow eyes
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
        eyeL.position.set(-0.1, 1.18, 0.22);
        const eyeR = eyeL.clone();
        eyeR.position.x = 0.1;
        realisticGroup.add(eyeL, eyeR);
        
    } else {
        // Water Droplet elemental
        realBodyMat = new THREE.MeshStandardMaterial({
            color: 0x0ea5e9,
            emissive: 0x0284c7,
            emissiveIntensity: 0.8,
            roughness: 0.05,
            metalness: 0.9,
            transparent: true,
            opacity: 0.8
        });
        
        realHeadMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.6,
            roughness: 0.1,
            metalness: 0.8,
            transparent: true,
            opacity: 0.85
        });
        
        realHairMat = new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            emissive: 0x0369a1,
            emissiveIntensity: 0.9,
            roughness: 0.05,
            metalness: 0.9,
            transparent: true,
            opacity: 0.8
        });
        
        // Tapering droplet body
        const bodyGeo = new THREE.CylinderGeometry(0.08, 0.35, 1.1, 16);
        const realBody = new THREE.Mesh(bodyGeo, realBodyMat);
        realBody.position.y = 0.55;
        realBody.castShadow = true;
        realBody.receiveShadow = true;
        realisticGroup.add(realBody);
        
        // Drop head
        const headGeo = new THREE.SphereGeometry(0.28, 16, 16);
        const realHead = new THREE.Mesh(headGeo, realHeadMat);
        realHead.position.y = 1.15;
        realHead.castShadow = true;
        realisticGroup.add(realHead);
        
        // Fluid ponytail hair drop
        const ponytail = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.8, 16), realHairMat);
        ponytail.position.set(0, 1.1, -0.4);
        ponytail.rotation.x = -Math.PI / 4;
        ponytail.castShadow = true;
        realisticGroup.add(ponytail);
        
        // Glowing cyan eyes
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe }); // neon cyan eyes
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
        eyeL.position.set(-0.1, 1.18, 0.22);
        const eyeR = eyeL.clone();
        eyeR.position.x = 0.1;
        realisticGroup.add(eyeL, eyeR);
    }
    
    // Hide realistic group by default
    realisticGroup.visible = false;
    playerGroup.add(realisticGroup);

    // Glowing point light centered on player
    const glowColor = (type === 'fire') ? 0xff4500 : 0x00bfff;
    const glow = new THREE.PointLight(glowColor, 1.8, 8, 1.5);
    glow.position.y = 0.8;
    glow.castShadow = true;
    glow.shadow.bias = -0.002;
    playerGroup.add(glow);

    playerGroup.userData.anim = { headGroup, body, armL, armR, legL, legR };
    playerGroup.userData.voxelGroup = voxelGroup;
    playerGroup.userData.realisticGroup = realisticGroup;
    
    return playerGroup;
}

export function resetPlayerAnimation(playerData) {
    const animParts = playerData.object.userData.anim;
    if (!animParts) return;
    playerData.walkPhase = 0;
    animParts.body.position.y = 0.75;
    animParts.headGroup.position.y = 1.35;
    animParts.armL.rotation.set(0, 0, 0);
    animParts.armR.rotation.set(0, 0, 0);
    animParts.legL.rotation.set(0, 0, 0);
    animParts.legR.rotation.set(0, 0, 0);
}
