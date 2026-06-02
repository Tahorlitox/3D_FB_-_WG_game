import * as THREE from 'three';

export const levelState = {
    platforms: [],
    checkpoints: [],
    hazards: [],
    pressurePlates: [],
    goals: [],
    collectibles: [],
    levers: [],
    movingPlatforms: [],
    doors: [],
    pushers: [],
    pushableObjects: [],
    dualPressurePlates: [],
    trampolines: [],
    teleporters: [],
    crumblingPlatforms: [],
    speedBoosts: [],
    
    // Counts for level tracking
    totalRedGems: 0,
    totalBlueGems: 0,
    totalNeutralGems: 0
};

// Texture Loader
const textureLoader = new THREE.TextureLoader();

// Reusable textures (Forest Temple mossy brick styles)
const brickTexture = textureLoader.load('https://threejs.org/examples/textures/brick_diffuse.jpg');
brickTexture.wrapS = THREE.RepeatWrapping;
brickTexture.wrapT = THREE.RepeatWrapping;
brickTexture.repeat.set(2, 2);

const brickBumpTexture = textureLoader.load('https://threejs.org/examples/textures/brick_bump.jpg');
brickBumpTexture.wrapS = THREE.RepeatWrapping;
brickBumpTexture.wrapT = THREE.RepeatWrapping;
brickBumpTexture.repeat.set(2, 2);

export class LevelBuilder {
    constructor() {
        this.scene = null;
        
        // Materials cache
        this.platMat = new THREE.MeshStandardMaterial({
            map: brickTexture,
            bumpMap: brickBumpTexture,
            bumpScale: 0.05,
            roughness: 0.8
        });
        
        this.hazardMats = {
            fire: new THREE.MeshStandardMaterial({
                color: 0xff3b00,
                emissive: 0xff3b00,
                emissiveIntensity: 1.5,
                roughness: 0.9
            }),
            water: new THREE.MeshStandardMaterial({
                color: 0x3b82f6,
                emissive: 0x1d4ed8,
                emissiveIntensity: 0.6,
                roughness: 0.1,
                metalness: 0.8,
                transparent: true,
                opacity: 0.75
            }),
            neutral: new THREE.MeshStandardMaterial({
                color: 0x10b981,
                emissive: 0x047857,
                emissiveIntensity: 0.6,
                roughness: 0.8
            })
        };
        
        this.movingPlatMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5, metalness: 0.3 });
        this.doorMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.6 });
        this.pressurePlateMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
        this.leverBaseMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.5 });
        this.leverHandleMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.2, metalness: 0.8 });
        
        this.pushableMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.9,
            metalness: 0.1
        });
        
        this.goalMats = {
            fire: new THREE.MeshStandardMaterial({
                color: 0xff4500,
                emissive: 0xff4500,
                emissiveIntensity: 0.8,
                transparent: true,
                opacity: 0.65
            }),
            water: new THREE.MeshStandardMaterial({
                color: 0x00bfff,
                emissive: 0x00bfff,
                emissiveIntensity: 0.8,
                transparent: true,
                opacity: 0.65
            })
        };
        
        this.gemMats = {
            fire: new THREE.MeshStandardMaterial({
                color: 0xef4444,
                emissive: 0xef4444,
                emissiveIntensity: 0.8,
                metalness: 0.7,
                roughness: 0.1
            }),
            water: new THREE.MeshStandardMaterial({
                color: 0x3b82f6,
                emissive: 0x3b82f6,
                emissiveIntensity: 0.8,
                metalness: 0.7,
                roughness: 0.1
            }),
            neutral: new THREE.MeshStandardMaterial({
                color: 0xe2e8f0,
                emissive: 0xe2e8f0,
                emissiveIntensity: 0.5,
                metalness: 0.9,
                roughness: 0.1
            })
        };
        
        this.gemGeo = new THREE.OctahedronGeometry(0.3, 0);
    }
    
    init(scene) {
        this.scene = scene;
        this.clearLevel();
    }
    
    clearLevel() {
        if (!this.scene) return;
        
        // Remove and dispose of all elements in levelState
        const removeMesh = (mesh) => {
            if (!mesh) return;
            this.scene.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
            // Note: Cache reusable materials, do not dispose of class materials
        };
        
        levelState.platforms.forEach(removeMesh);
        levelState.platforms = [];
        
        levelState.checkpoints.forEach(c => c.pair.forEach(removeMesh));
        levelState.checkpoints = [];
        
        levelState.hazards.forEach(h => removeMesh(h.object));
        levelState.hazards = [];
        
        levelState.goals.forEach(g => removeMesh(g.object));
        levelState.goals = [];
        
        levelState.levers.forEach(l => {
            removeMesh(l.mesh);
            removeMesh(l.handleMesh);
        });
        levelState.levers = [];
        
        levelState.movingPlatforms.forEach(p => removeMesh(p.mesh));
        levelState.movingPlatforms = [];
        
        levelState.collectibles.forEach(c => removeMesh(c.mesh));
        levelState.collectibles = [];
        
        levelState.pressurePlates.forEach(p => removeMesh(p.mesh));
        levelState.pressurePlates = [];
        
        levelState.dualPressurePlates.forEach(p => removeMesh(p.mesh));
        levelState.dualPressurePlates = [];
        
        levelState.doors.forEach(d => removeMesh(d.mesh));
        levelState.doors = [];
        
        levelState.pushers.forEach(p => removeMesh(p.mesh));
        levelState.pushers = [];
        
        levelState.pushableObjects.forEach(p => removeMesh(p.mesh));
        levelState.pushableObjects = [];
        
        levelState.trampolines.forEach(t => removeMesh(t.mesh));
        levelState.trampolines = [];
        
        levelState.teleporters.forEach(t => {
            removeMesh(t.mesh);
            removeMesh(t.ring);
        });
        levelState.teleporters = [];
        
        levelState.crumblingPlatforms.forEach(c => removeMesh(c.mesh));
        levelState.crumblingPlatforms = [];
        
        levelState.speedBoosts.forEach(s => removeMesh(s.mesh));
        levelState.speedBoosts = [];
        
        // Reset gem trackers
        levelState.totalRedGems = 0;
        levelState.totalBlueGems = 0;
        levelState.totalNeutralGems = 0;
    }
    
    buildLevel(levelData) {
        this.clearLevel();
        if (!levelData || !levelData.layout) return;
        
        levelData.layout.forEach(data => {
            let mesh;
            let geometry;
            
            switch (data.type) {
                case 'platform': {
                    const extrudeSettings = { steps: 1, depth: data.size?.depth || 2, bevelEnabled: false };
                    switch (data.shape) {
                        case 'box':
                            geometry = new THREE.BoxGeometry(...data.size);
                            mesh = new THREE.Mesh(geometry, this.platMat);
                            mesh.position.set(...data.pos);
                            break;
                        case 'column':
                            // Cylinder column (radiusTop, radiusBottom, height, radialSegments)
                            geometry = new THREE.CylinderGeometry(data.size[0], data.size[2] || data.size[0], data.size[1], 24);
                            mesh = new THREE.Mesh(geometry, this.platMat);
                            mesh.position.set(...data.pos);
                            break;
                        case 'triangle':
                            const triShape = new THREE.Shape().moveTo(0, 0).lineTo(data.size.base / 2, data.size.height).lineTo(data.size.base, 0).lineTo(0, 0);
                            geometry = new THREE.ExtrudeGeometry(triShape, extrudeSettings);
                            mesh = new THREE.Mesh(geometry, this.platMat);
                            mesh.position.set(...data.pos);
                            break;
                        case 'trapezoid':
                            const trapSideOffset = (data.size.bBase - data.size.tBase) / 2;
                            const trapShape = new THREE.Shape().moveTo(0, 0).lineTo(data.size.bBase, 0).lineTo(data.size.bBase - trapSideOffset, data.size.height).lineTo(trapSideOffset, data.size.height).lineTo(0, 0);
                            geometry = new THREE.ExtrudeGeometry(trapShape, extrudeSettings);
                            mesh = new THREE.Mesh(geometry, this.platMat);
                            mesh.position.set(...data.pos);
                            break;
                        case 'rightTrapezoid': {
                            const { bBase, tBase, height } = data.size;
                            const rightTrapShape = new THREE.Shape()
                                .moveTo(0, 0)       
                                .lineTo(bBase, 0)   
                                .lineTo(tBase, height) 
                                .lineTo(0, height)  
                                .lineTo(0, 0);      
                            geometry = new THREE.ExtrudeGeometry(rightTrapShape, extrudeSettings);
                            mesh = new THREE.Mesh(geometry, this.platMat);
                            mesh.position.set(...data.pos);
                            break;
                        }
                        case 'curve':
                            const curve = new THREE.CatmullRomCurve3(data.path.map(p => new THREE.Vector3(...p)));
                            const shape = new THREE.Shape().moveTo(-data.width / 2, 0).lineTo(data.width / 2, 0).lineTo(data.width / 2, -data.thickness).lineTo(-data.width / 2, -data.thickness).lineTo(-data.width / 2, 0);
                            const curveExtrudeSettings = { steps: 50, bevelEnabled: false, extrudePath: curve };
                            geometry = new THREE.ExtrudeGeometry(shape, curveExtrudeSettings);
                            mesh = new THREE.Mesh(geometry, this.platMat);
                            break;
                    }
                    if (mesh) {
                        if (data.rotation) mesh.rotation.set(...data.rotation);
                        mesh.receiveShadow = true;
                        mesh.castShadow = true;
                        this.scene.add(mesh);
                        levelState.platforms.push(mesh);
                    }
                    break;
                }
                
                case 'hazard': {
                    geometry = new THREE.BoxGeometry(...data.size);
                    mesh = new THREE.Mesh(geometry, this.hazardMats[data.kind] || this.hazardMats['neutral']);
                    mesh.position.set(...data.pos);
                    this.scene.add(mesh);
                    
                    if (data.harmfulTo === 'both') {
                        levelState.hazards.push({ object: mesh, harmfulTo: 0 });
                        levelState.hazards.push({ object: mesh, harmfulTo: 1 });
                    } else {
                        levelState.hazards.push({ object: mesh, harmfulTo: data.harmfulTo });
                    }
                    break;
                }
                
                case 'pushable': {
                    if (data.shape === 'boulder') {
                        geometry = new THREE.SphereGeometry(data.size[0] / 2, 18, 18);
                    } else {
                        geometry = new THREE.BoxGeometry(...data.size);
                    }
                    mesh = new THREE.Mesh(geometry, this.pushableMat);
                    const startPos = new THREE.Vector3(...data.pos);
                    mesh.position.copy(startPos);
                    mesh.castShadow = true;
                    mesh.receiveShadow = true;
                    this.scene.add(mesh);
                    levelState.platforms.push(mesh);
                    levelState.pushableObjects.push({
                        mesh,
                        velocity: new THREE.Vector3(),
                        isGrounded: false,
                        mass: data.mass || 1.5,
                        frameVelocity: new THREE.Vector3(),
                        startPos: startPos.clone()
                    });
                    break;
                }
                
                case 'mechanism': {
                    switch (data.kind) {
                        case 'pressurePlate': {
                            const link = data.linksTo;
                            let linkedObject;
                            let plateMat;
                            
                            if (link.name) {
                                linkedObject = levelState.doors.find(d => d.name === link.name) || 
                                               levelState.movingPlatforms.find(p => p.name === link.name);
                            }
                            
                            if (!linkedObject) {
                                const color = data.color ? new THREE.Color(data.color) : new THREE.Color(0x6b7280);
                                const linkedObjMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
                                plateMat = linkedObjMat;
                                
                                if (link.type === 'door') {
                                    const linkMesh = new THREE.Mesh(new THREE.BoxGeometry(...link.size), linkedObjMat);
                                    const startPos = new THREE.Vector3(...link.start);
                                    const endPos = new THREE.Vector3(...link.end);
                                    linkMesh.position.copy(startPos);
                                    linkMesh.castShadow = true;
                                    linkMesh.receiveShadow = true;
                                    this.scene.add(linkMesh);
                                    
                                    linkedObject = { mesh: linkMesh, startPos, endPos, name: link.name, activePlates: 0 };
                                    levelState.doors.push(linkedObject);
                                    levelState.platforms.push(linkMesh);
                                } else if (link.type === 'movingPlatform') {
                                    const waypoints = link.path.map(p => new THREE.Vector3(...p));
                                    const movingPlat = new THREE.Mesh(new THREE.BoxGeometry(...link.size), linkedObjMat);
                                    movingPlat.position.copy(waypoints[0]);
                                    movingPlat.castShadow = true;
                                    movingPlat.receiveShadow = true;
                                    this.scene.add(movingPlat);
                                    levelState.platforms.push(movingPlat);
                                    
                                    linkedObject = {
                                        mesh: movingPlat,
                                        waypoints,
                                        currentTargetIndex: 1,
                                        speed: link.speed || 0.02,
                                        name: link.name,
                                        activePlates: 0,
                                        velocity: new THREE.Vector3()
                                    };
                                    levelState.movingPlatforms.push(linkedObject);
                                }
                            } else {
                                plateMat = linkedObject.mesh.material;
                            }
                            
                            const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(...data.size), plateMat);
                            plateMesh.position.set(...data.pos);
                            this.scene.add(plateMesh);
                            
                            if (linkedObject) {
                                levelState.pressurePlates.push({
                                    mesh: plateMesh,
                                    linkedObject: linkedObject,
                                    isPressed: false,
                                    timer: data.timer,
                                    countdown: data.timer
                                });
                            }
                            break;
                        }
                        
                        case 'lever': {
                            const link = data.linksTo;
                            if (link.type !== 'movingPlatform') break;
                            
                            const baseColor = data.color ? new THREE.Color(data.color) : new THREE.Color(0x4b5563);
                            const currentLeverBaseMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.5 });
                            const currentLeverHandleMat = new THREE.MeshStandardMaterial({ color: baseColor.clone().offsetHSL(0, 0, 0.2), roughness: 0.2, metalness: 0.8 });
                            const currentMovingPlatMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.6 });
                            
                            const leverBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.5), currentLeverBaseMat);
                            leverBase.position.set(...data.pos);
                            this.scene.add(leverBase);
                            
                            const leverHandle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), currentLeverHandleMat);
                            leverHandle.position.set(data.pos[0], data.pos[1] + 0.6, data.pos[2]);
                            leverHandle.geometry.translate(0, -0.5, 0);
                            leverHandle.rotation.z = -Math.PI / 4;
                            this.scene.add(leverHandle);
                            
                            const waypoints = link.path.map(p => new THREE.Vector3(...p));
                            const movingPlat = new THREE.Mesh(new THREE.BoxGeometry(...link.size), currentMovingPlatMat);
                            movingPlat.position.copy(waypoints[0]);
                            movingPlat.castShadow = true;
                            movingPlat.receiveShadow = true;
                            this.scene.add(movingPlat);
                            levelState.platforms.push(movingPlat);
                            
                            const platformController = {
                                mesh: movingPlat,
                                waypoints,
                                currentTargetIndex: 1,
                                speed: link.speed || 0.02,
                                isActive: false,
                                velocity: new THREE.Vector3()
                            };
                            levelState.movingPlatforms.push(platformController);
                            levelState.levers.push({
                                mesh: leverBase,
                                handleMesh: leverHandle,
                                activated: false,
                                linkedObject: platformController
                            });
                            break;
                        }
                    }
                    break;
                }
                
                case 'goal': {
                    mesh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3, 1.5), this.goalMats[data.kind]);
                    mesh.position.set(...data.pos);
                    this.scene.add(mesh);
                    levelState.goals.push({ object: mesh, player: data.kind === 'fire' ? 0 : 1 });
                    break;
                }
                
                case 'collectible': {
                    const mat = this.gemMats[data.kind];
                    const gem = new THREE.Mesh(this.gemGeo, mat);
                    gem.position.set(...data.pos);
                    this.scene.add(gem);
                    levelState.collectibles.push({ mesh: gem, type: data.kind });
                    
                    if (data.kind === 'fire') levelState.totalRedGems++;
                    else if (data.kind === 'water') levelState.totalBlueGems++;
                    else levelState.totalNeutralGems++;
                    break;
                }
                
                case 'trampoline': {
                    const mat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 }); // bouncy green
                    mesh = new THREE.Mesh(new THREE.BoxGeometry(...data.size), mat);
                    mesh.position.set(...data.pos);
                    mesh.castShadow = true;
                    this.scene.add(mesh);
                    levelState.platforms.push(mesh);
                    levelState.trampolines.push({ mesh, force: data.force || 0.65, squishTime: 0 });
                    break;
                }
                
                case 'teleporter': {
                    const color = data.color ? new THREE.Color(data.color) : new THREE.Color(0x3b82f6);
                    const baseMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.2 });
                    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.15, 16), baseMat);
                    base.position.set(...data.pos);
                    base.receiveShadow = true;
                    this.scene.add(base);
                    
                    const ringMat = new THREE.MeshStandardMaterial({ 
                        color: color, 
                        emissive: color, 
                        emissiveIntensity: 0.8, 
                        transparent: true, 
                        opacity: 0.8 
                    });
                    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.08, 8, 24), ringMat);
                    ring.position.set(data.pos[0], data.pos[1] + 0.8, data.pos[2]);
                    this.scene.add(ring);
                    
                    levelState.teleporters.push({
                        mesh: base,
                        ring: ring,
                        targetPos: new THREE.Vector3(...data.targetPos),
                        cooldown: 0,
                        color: color
                    });
                    break;
                }
                
                case 'crumblingPlatform': {
                    const mat = new THREE.MeshStandardMaterial({ 
                        color: 0x4b5563, // dark gray slate 
                        emissive: 0x000000, 
                        emissiveIntensity: 0.1,
                        roughness: 0.9 
                    });
                    mesh = new THREE.Mesh(new THREE.BoxGeometry(...data.size), mat);
                    mesh.position.set(...data.pos);
                    mesh.castShadow = true;
                    mesh.receiveShadow = true;
                    this.scene.add(mesh);
                    levelState.platforms.push(mesh);
                    
                    levelState.crumblingPlatforms.push({
                        mesh: mesh,
                        startPos: new THREE.Vector3(...data.pos),
                        timer: 1.5,
                        maxTime: 1.5,
                        isSteppedOn: false,
                        isCrumbled: false,
                        respawnTimer: 0
                    });
                    break;
                }
                
                case 'speedBoost': {
                    const mat = new THREE.MeshStandardMaterial({ 
                        color: 0xf59e0b, 
                        emissive: 0xf59e0b, 
                        emissiveIntensity: 0.6, 
                        metalness: 0.8, 
                        roughness: 0.2 
                    });
                    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), mat);
                    gem.position.set(...data.pos);
                    this.scene.add(gem);
                    levelState.speedBoosts.push({ mesh: gem });
                    break;
                }
                
                case 'decor': {
                    const group = new THREE.Group();
                    group.position.set(...data.pos);
                    
                    if (data.kind === 'tree') {
                        const trunkGeo = new THREE.CylinderGeometry(0.18, 0.35, 3, 10);
                        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4f3824, roughness: 0.9 });
                        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
                        trunk.position.y = 1.5;
                        trunk.castShadow = true;
                        trunk.receiveShadow = true;
                        group.add(trunk);
                        
                        const leafMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 }); // rich moss forest green
                        const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 1), leafMat);
                        foliage.position.y = 3.5;
                        foliage.castShadow = true;
                        group.add(foliage);
                        
                        const foliage2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), leafMat);
                        foliage2.position.set(0.7, 4.1, -0.5);
                        foliage2.castShadow = true;
                        group.add(foliage2);
                    } else if (data.kind === 'arch') {
                        const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 }); // ruins stone slate
                        
                        const colL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 4, 12), stoneMat);
                        colL.position.set(-2, 2, 0);
                        colL.castShadow = true;
                        colL.receiveShadow = true;
                        group.add(colL);
                        
                        const colR = colL.clone();
                        colR.position.x = 2;
                        group.add(colR);
                        
                        const cap = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.5, 1.0), stoneMat);
                        cap.position.set(0, 4.15, 0);
                        cap.castShadow = true;
                        cap.receiveShadow = true;
                        group.add(cap);
                    }
                    
                    this.scene.add(group);
                    levelState.platforms.push(group); // Add for LevelBuilder clear dynamic items list garbage collection
                    break;
                }
            }
        });
    }
    
    update(time) {
        // 1. Rotate gems and speed boost icons
        levelState.collectibles.forEach(gem => {
            gem.mesh.rotation.y += 0.025;
            gem.mesh.position.y += Math.sin(time * 2 + gem.mesh.position.x) * 0.002; // floating wave
        });
        
        levelState.speedBoosts.forEach(sb => {
            sb.mesh.rotation.y -= 0.035;
            sb.mesh.position.y += Math.sin(time * 3 + sb.mesh.position.x) * 0.0025;
        });
        
        // 2. Pulse portal rings and water/fire hazard color intensities
        levelState.teleporters.forEach(t => {
            t.ring.rotation.y += 0.04;
            t.ring.rotation.x += 0.01;
            
            // Pulse emissive intensity
            t.ring.material.emissiveIntensity = 0.5 + Math.sin(time * 4) * 0.3;
        });
        
        // Dynamic water ripples / pulsing lava
        const wave = 0.5 + Math.sin(time * 3) * 0.25;
        this.hazardMats.fire.emissiveIntensity = 1.2 + wave;
        this.hazardMats.water.opacity = 0.6 + Math.sin(time) * 0.15;
    }
}

export const builder = new LevelBuilder();
export const platforms = levelState.platforms;
export const hazards = levelState.hazards;
export const pressurePlates = levelState.pressurePlates;
export const goals = levelState.goals;
export const collectibles = levelState.collectibles;
export const levers = levelState.levers;
export const movingPlatforms = levelState.movingPlatforms;
export const doors = levelState.doors;
export const pushableObjects = levelState.pushableObjects;
export const dualPressurePlates = levelState.dualPressurePlates;
export const trampolines = levelState.trampolines;
export const teleporters = levelState.teleporters;
export const crumblingPlatforms = levelState.crumblingPlatforms;
export const speedBoosts = levelState.speedBoosts;
