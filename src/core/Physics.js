import * as THREE from 'three';
import { levelState } from '../levels/LevelBuilder.js';
import { gameState } from './GameState.js';

const playerSpeed = 0.1;
const playerRotationSpeed = 0.05;
const gravity = -0.015;
const jumpHeight = 0.35;

export function getPlayerBounds(player) {
    return {
        minX: player.position.x - 0.5, maxX: player.position.x + 0.5,
        minY: player.position.y, maxY: player.position.y + 1.8,
        minZ: player.position.z - 0.5, maxZ: player.position.z + 0.5
    };
}

export function getObjectBounds(object) {
    const box = new THREE.Box3().setFromObject(object);
    return {
        minX: box.min.x, maxX: box.max.x,
        minY: box.min.y, maxY: box.max.y,
        minZ: box.min.z, maxZ: box.max.z
    };
}

export function checkCollision(bounds1, bounds2) {
    return bounds1.minX < bounds2.maxX && bounds1.maxX > bounds2.minX &&
           bounds1.minY < bounds2.maxY && bounds1.maxY > bounds2.minY &&
           bounds1.minZ < bounds2.maxZ && bounds1.maxZ > bounds2.minZ;
}

export function updatePressurePlates(players) {
    const delta = 1 / 60;
    levelState.pressurePlates.forEach(plate => {
        let isObjectOnPlate = false;
        
        for (const player of players) {
            if (checkCollision(getPlayerBounds(player.object), getObjectBounds(plate.mesh))) {
                isObjectOnPlate = true;
                break;
            }
        }
        
        if (!isObjectOnPlate) {
            for (const pushable of levelState.pushableObjects) {
                if (checkCollision(getObjectBounds(pushable.mesh), getObjectBounds(plate.mesh))) {
                    isObjectOnPlate = true;
                    break;
                }
            }
        }

        const linkedObj = plate.linkedObject;
        const wasPressed = plate.isPressed;

        if (isObjectOnPlate) {
            plate.isPressed = true;
            if (plate.timer) plate.countdown = plate.timer;
        } else {
            if (plate.timer) {
                if (plate.countdown > 0) plate.countdown -= delta;
                if (plate.countdown <= 0) plate.isPressed = false;
            } else {
                plate.isPressed = false;
            }
        }

        if (plate.isPressed && !wasPressed) {
            linkedObj.activePlates++;
        } else if (!plate.isPressed && wasPressed) {
            linkedObj.activePlates--;
        }
    });
}

export function updateDoors() {
    levelState.doors.forEach(door => {
        const isActive = door.activePlates > 0;
        const target = isActive ? door.endPos : door.startPos;
        door.mesh.position.lerp(target, 0.05);

        const isCollidable = !isActive;
        const isCurrentlyInPlatforms = levelState.platforms.includes(door.mesh);

        if (isCollidable && !isCurrentlyInPlatforms) {
            levelState.platforms.push(door.mesh);
        } else if (!isCollidable && isCurrentlyInPlatforms) {
            const index = levelState.platforms.indexOf(door.mesh);
            if (index > -1) levelState.platforms.splice(index, 1);
        }
    });
}

export function updateDualPressurePlates(players) {
    levelState.dualPressurePlates.forEach(plate => {
        const plateBounds = getObjectBounds(plate.mesh);
        
        plate.player1On = checkCollision(getPlayerBounds(players[0].object), plateBounds);
        plate.player2On = checkCollision(getPlayerBounds(players[1].object), plateBounds);

        const bothPlayersOn = plate.player1On && plate.player2On;
        const door = plate.linkedDoor;

        if (bothPlayersOn) {
            if (!plate.isPressed) {
                plate.isPressed = true;
                const index = levelState.platforms.indexOf(door.mesh);
                if (index > -1) levelState.platforms.splice(index, 1);
                plate.mesh.material.emissive.setHex(0xffffff);
            }
        } else {
            if (plate.isPressed) {
                plate.isPressed = false;
                if (!levelState.platforms.includes(door.mesh)) {
                    levelState.platforms.push(door.mesh);
                }
                plate.mesh.material.emissive.setHex(0x9f7aea);
            }
        }

        const target = plate.isPressed ? door.endPos : door.startPos;
        door.mesh.position.lerp(target, 0.05);
    });
}

export function updatePushableObjects() {
    const friction = 0.95;
    levelState.pushableObjects.forEach(obj => {
        const oldPos = obj.mesh.position.clone();
        
        obj.velocity.y += gravity;
        obj.mesh.position.y += obj.velocity.y;

        const effectiveFriction = Math.pow(friction, obj.mass || 1);
        obj.velocity.x *= effectiveFriction;
        obj.velocity.z *= effectiveFriction;

        obj.isGrounded = false;
        let objBounds = getObjectBounds(obj.mesh);

        for (const platform of levelState.platforms) {
            if (platform === obj.mesh) continue;
            const platformBounds = getObjectBounds(platform);
            if (checkCollision(objBounds, platformBounds)) {
                if (obj.velocity.y <= 0) {
                    obj.mesh.position.y = platformBounds.maxY + (objBounds.maxY - objBounds.minY) / 2;
                    obj.velocity.y = 0;
                    obj.isGrounded = true;
                } else {
                    obj.mesh.position.y = platformBounds.minY - (objBounds.maxY - objBounds.minY) / 2;
                    obj.velocity.y = 0;
                }
                break;
            }
        }

        const originalX = obj.mesh.position.x;
        const originalZ = obj.mesh.position.z;
        obj.mesh.position.x += obj.velocity.x;
        obj.mesh.position.z += obj.velocity.z;

        // Visual rolling rotation for sphere shapes (boulders)
        if (obj.mesh.geometry.type === 'SphereGeometry') {
            const distanceMovedX = obj.velocity.x;
            const distanceMovedZ = obj.velocity.z;
            const radius = obj.mesh.geometry.parameters.radius || 0.75;
            obj.mesh.rotation.z -= distanceMovedX / radius;
            obj.mesh.rotation.x += distanceMovedZ / radius;
        }

        objBounds = getObjectBounds(obj.mesh);
        for (const platform of levelState.platforms) {
            if (platform === obj.mesh) continue;
            const platformBounds = getObjectBounds(platform);
            if (checkCollision(objBounds, platformBounds) && objBounds.minY < platformBounds.maxY) {
                obj.mesh.position.x = originalX;
                obj.mesh.position.z = originalZ;
                obj.velocity.x *= -0.5;
                obj.velocity.z *= -0.5;
                break;
            }
        }

        obj.frameVelocity.subVectors(obj.mesh.position, oldPos);
    });
}

export function updateInteractiveObjects() {
    levelState.movingPlatforms.forEach(p => {
        const oldPos = p.mesh.position.clone();
        const isPlateActivated = p.activePlates !== undefined && p.activePlates > 0;
        const isActive = p.isActive || isPlateActivated;

        let target;

        if (isActive) {
            if (p.currentTargetIndex >= p.waypoints.length) {
                p.currentTargetIndex = p.waypoints.length - 1;
            }
            target = p.waypoints[p.currentTargetIndex];
            if (p.mesh.position.distanceTo(target) < 0.05) {
                if (p.currentTargetIndex < p.waypoints.length - 1) {
                    p.currentTargetIndex++;
                }
            }
        } else {
            target = p.waypoints[0];
            if (p.mesh.position.distanceTo(target) < 0.05) {
                p.currentTargetIndex = 1;
            }
        }
        p.mesh.position.lerp(target, p.speed || 0.02);
        p.velocity.subVectors(p.mesh.position, oldPos);
    });

    levelState.trampolines.forEach(t => {
        if (t.squishTime > 0) {
            t.squishTime--;
            t.mesh.scale.y = THREE.MathUtils.lerp(t.mesh.scale.y, 1.0, 0.15);
            t.mesh.scale.x = THREE.MathUtils.lerp(t.mesh.scale.x, 1.0, 0.15);
            t.mesh.scale.z = THREE.MathUtils.lerp(t.mesh.scale.z, 1.0, 0.15);
        }
    });
}

export function updatePlayer(playerData, playerIndex, keys, particles, audio, uiCallbacks) {
    const player = playerData.object;
    const controls = playerData.controls;

    // Moving Platform velocity carryover
    if (playerData.isGrounded && playerData.groundedOn) {
        const movingPlatform = levelState.movingPlatforms.find(p => p.mesh === playerData.groundedOn);
        if (movingPlatform) {
            player.position.add(movingPlatform.velocity);
        }
        const pushableObject = levelState.pushableObjects.find(p => p.mesh === playerData.groundedOn);
        if (pushableObject) {
            player.position.add(pushableObject.frameVelocity);
        }
    }

    if (keys.isPressed(controls.left)) player.rotation.y += playerRotationSpeed;
    if (keys.isPressed(controls.right)) player.rotation.y -= playerRotationSpeed;

    let groundNormal = null;
    const animParts = player.userData.anim;

    // Lever interact key
    if (keys.isPressed(controls.interact)) {
        for (const lever of levelState.levers) {
            if (player.position.distanceTo(lever.mesh.position) < 2.5) {
                lever.activated = !lever.activated;
                lever.handleMesh.rotation.z = lever.activated ? Math.PI / 4 : -Math.PI / 4;
                if (lever.linkedObject && 'isActive' in lever.linkedObject) {
                    lever.linkedObject.isActive = lever.activated;
                }
                break;
            }
        }
        keys.keys[controls.interact] = false; // consume trigger
    }
    
    const isMoving = (keys.isPressed(controls.forward) || keys.isPressed(controls.back)) && playerData.isGrounded;

    // Voxel animation loops
    if (playerData.isGrounded) {
        if (isMoving) {
            playerData.walkPhase += 0.2; 
            const walkCycle = Math.sin(playerData.walkPhase);
            const bobble = Math.abs(walkCycle) * 0.05; 
            animParts.body.position.y = 0.75 + bobble;
            animParts.headGroup.position.y = 1.35 + bobble;
            animParts.armL.rotation.x = walkCycle * 0.8;
            animParts.armR.rotation.x = -walkCycle * 0.8;
            animParts.legL.rotation.x = -walkCycle * 1.0;
            animParts.legR.rotation.x = walkCycle * 1.0;
        } else {
            playerData.walkPhase = 0;
            animParts.body.position.y = THREE.MathUtils.lerp(animParts.body.position.y, 0.75, 0.1);
            animParts.headGroup.position.y = THREE.MathUtils.lerp(animParts.headGroup.position.y, 1.35, 0.1);
            animParts.armL.rotation.x = THREE.MathUtils.lerp(animParts.armL.rotation.x, 0, 0.1);
            animParts.armR.rotation.x = THREE.MathUtils.lerp(animParts.armR.rotation.x, 0, 0.1);
            animParts.legL.rotation.x = THREE.MathUtils.lerp(animParts.legL.rotation.x, 0, 0.1);
            animParts.legR.rotation.x = THREE.MathUtils.lerp(animParts.legR.rotation.x, 0, 0.1);
        }
    } else {
        playerData.walkPhase = 0;
        animParts.body.position.y = THREE.MathUtils.lerp(animParts.body.position.y, 0.65, 0.1);
        animParts.headGroup.position.y = THREE.MathUtils.lerp(animParts.headGroup.position.y, 1.25, 0.1);
        animParts.armL.rotation.x = THREE.MathUtils.lerp(animParts.armL.rotation.x, -0.5, 0.1);
        animParts.armR.rotation.x = THREE.MathUtils.lerp(animParts.armR.rotation.x, -0.5, 0.1);
        animParts.legL.rotation.x = THREE.MathUtils.lerp(animParts.legL.rotation.x, 0.8, 0.1);
        animParts.legR.rotation.x = THREE.MathUtils.lerp(animParts.legR.rotation.x, 0.8, 0.1);
    }

    // Speed Boost multipliers
    let currentSpeed = playerSpeed;
    if (playerData.speedBoostTimer && playerData.speedBoostTimer > 0) {
        playerData.speedBoostTimer -= 1 / 60;
        currentSpeed *= 1.7;
        if (Math.random() < 0.4) {
            particles.spawn(player.position.clone().add(new THREE.Vector3(0, 0.4, 0)), 0xf1c40f, 0.3);
        }
    }

    // Jumping
    if (keys.isPressed(controls.jump) && playerData.isGrounded) {
        playerData.isGrounded = false;
        playerData.velocityY = jumpHeight;
        audio.playJump(playerIndex);
    }

    playerData.velocityY += gravity;
    playerData.groundedOn = null;
    playerData.isGrounded = false;

    // Ground check raycast
    const fallDistance = Math.abs(playerData.velocityY);
    const rayOrigin = player.position.clone().add(new THREE.Vector3(0, 0.1, 0)); 
    const groundRaycaster = new THREE.Raycaster(rayOrigin, new THREE.Vector3(0, -1, 0), 0, fallDistance + 0.2);
    const groundIntersects = groundRaycaster.intersectObjects(levelState.platforms, false);

    if (playerData.velocityY <= 0 && groundIntersects.length > 0) {
        const ground = groundIntersects[0];
        const trampoline = levelState.trampolines.find(t => t.mesh === ground.object);
        
        if (trampoline) {
            playerData.velocityY = trampoline.force;
            playerData.isGrounded = false;
            
            trampoline.mesh.scale.set(1.2, 0.2, 1.2);
            trampoline.squishTime = 10;
            particles.triggerSpawnBurst(trampoline.mesh.position, playerData.type);
        } else {
            // Check if crumbling platform is stepped on
            const crumbling = levelState.crumblingPlatforms.find(c => c.mesh === ground.object);
            if (crumbling && !crumbling.isCrumbled) {
                crumbling.isSteppedOn = true;
            }
            
            player.position.y = ground.point.y; 
            playerData.velocityY = 0;
            playerData.isGrounded = true;
            playerData.groundedOn = ground.object;
            groundNormal = ground.face.normal.clone().transformDirection(ground.object.matrixWorld);
        }
    } else {
        player.position.y += playerData.velocityY;
        playerData.isGrounded = false;
    }

    // Horizontal Movement vector
    const horizDirection = new THREE.Vector3();
    if (keys.isPressed(controls.forward)) horizDirection.z = -1;
    if (keys.isPressed(controls.back)) horizDirection.z = 1;
    horizDirection.applyQuaternion(player.quaternion).multiplyScalar(currentSpeed);

    if (playerData.isGrounded && groundNormal) {
        horizDirection.projectOnPlane(groundNormal);
    }

    // Obstacle and wall collision checks
    if (horizDirection.lengthSq() > 0) { 
        const playerRadius = 0.45; 
        const rayDirection = horizDirection.clone().normalize();
        const rayOrigins = [
            player.position.clone().add(new THREE.Vector3(0, 0.3, 0)), 
            player.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 
            player.position.clone().add(new THREE.Vector3(0, 1.5, 0))  
        ];

        let closestHit = null;
        for (const origin of rayOrigins) {
            const horizontalRaycaster = new THREE.Raycaster(origin, rayDirection, 0, playerRadius + currentSpeed);
            const intersects = horizontalRaycaster.intersectObjects(levelState.platforms, false);
            if (intersects.length > 0) {
                if (!closestHit || intersects[0].distance < closestHit.distance) {
                    closestHit = intersects[0];
                }
            }
        }

        if (closestHit) {
            const pushable = levelState.pushableObjects.find(p => p.mesh === closestHit.object);
            if (pushable) {
                const pushDir = new THREE.Vector3().subVectors(pushable.mesh.position, player.position).setY(0).normalize();
                const pushStrength = 0.05 / (pushable.mass || 1);
                pushable.velocity.add(pushDir.multiplyScalar(pushStrength));
                horizDirection.set(0, 0, 0);
            } else {
                const wallNormal = closestHit.face.normal.clone().transformDirection(closestHit.object.matrixWorld);
                wallNormal.y = 0; 
                horizDirection.projectOnPlane(wallNormal);
            }
        }
    }
    player.position.add(horizDirection);

    // Ceiling collisions
    const headRaycaster = new THREE.Raycaster(
        player.position.clone().add(new THREE.Vector3(0, 1.7, 0)), 
        new THREE.Vector3(0, 1, 0)
    );
    const headIntersects = headRaycaster.intersectObjects(levelState.platforms, false);
    if (headIntersects.length > 0 && headIntersects[0].distance < 0.2) {
        player.position.y = headIntersects[0].point.y - 1.8;
        if (playerData.velocityY > 0) playerData.velocityY = 0;
    }

    // Out-of-bounds drop respawn
    if (player.position.y < -20) {
        player.position.copy(playerData.spawnPoint);
        playerData.velocityY = 0;
        playerData.isGrounded = true;
        particles.triggerSpawnBurst(playerData.spawnPoint, playerData.type);
    }

    // Hazard collisions
    for (const hazard of levelState.hazards) {
        if (hazard.harmfulTo === playerIndex && checkCollision(getPlayerBounds(player), getObjectBounds(hazard.object))) {
            player.position.copy(playerData.spawnPoint);
            playerData.velocityY = 0;
            playerData.isGrounded = true;
            particles.triggerSpawnBurst(playerData.spawnPoint, playerData.type);
        }
    }

    // Gems collections
    const playerBoundsForCollect = getPlayerBounds(player);
    for (let i = levelState.collectibles.length - 1; i >= 0; i--) {
        const gemData = levelState.collectibles[i];
        const gem = gemData.mesh;
        const canCollect = (playerData.type === gemData.type) || (gemData.type === 'neutral');

        if (canCollect && checkCollision(playerBoundsForCollect, getObjectBounds(gem))) {
            particles.scene.remove(gem);
            levelState.collectibles.splice(i, 1);
            
            if (gemData.type === 'fire') {
                gameState.redCollected++;
            } else if (gemData.type === 'water') {
                gameState.blueCollected++;
            } else { 
                gameState.neutralCollected++;
            }
            
            uiCallbacks.updateHUD();
            particles.triggerGemBurst(gem.position, gemData.type);
            audio.playCollect();
        }
    }

    // Teleporters
    levelState.teleporters.forEach(t => {
        if (t.cooldown <= 0) {
            const dist = player.position.distanceTo(t.mesh.position);
            if (dist < 1.0) {
                particles.triggerSpawnBurst(player.position, playerData.type);
                player.position.copy(t.targetPos);
                particles.triggerSpawnBurst(t.targetPos, playerData.type);
                
                t.cooldown = 2.0;
                const destPortal = levelState.teleporters.find(tp => tp.mesh.position.distanceTo(t.targetPos) < 1.5);
                if (destPortal) {
                    destPortal.cooldown = 2.0;
                }
            }
        }
    });

    // Speed boosts collectibles
    for (let i = levelState.speedBoosts.length - 1; i >= 0; i--) {
        const sb = levelState.speedBoosts[i];
        if (checkCollision(getPlayerBounds(player), getObjectBounds(sb.mesh))) {
            particles.scene.remove(sb.mesh);
            levelState.speedBoosts.splice(i, 1);
            playerData.speedBoostTimer = 5.0; // 5 seconds multiplier boost
            audio.playCollect();
            particles.triggerSpawnBurst(player.position, '#f59e0b');
        }
    }

    // Competition mode goals check
    if (gameState.mode === 'competition') {
        for (const goal of levelState.goals) {
            if (goal.player === playerIndex && !gameState.raceFinished) {
                const allOwnGemsCollected = (playerData.type === 'fire' && gameState.redCollected >= levelState.totalRedGems) ||
                                            (playerData.type === 'water' && gameState.blueCollected >= levelState.totalBlueGems);
                const allNeutralGemsCollected = gameState.neutralCollected >= levelState.totalNeutralGems;

                if (allOwnGemsCollected && allNeutralGemsCollected && checkCollision(getPlayerBounds(player), getObjectBounds(goal.object))) {
                    gameState.raceFinished = true;
                    uiCallbacks.triggerWinner(playerIndex);
                }
            }
        }
    }
}

export function updateCrumblingPlatforms() {
    const delta = 1 / 60;
    
    levelState.crumblingPlatforms.forEach(c => {
        if (c.isCrumbled) {
            // Respawn countdown
            c.respawnTimer -= delta;
            if (c.respawnTimer <= 0) {
                c.isCrumbled = false;
                c.isSteppedOn = false;
                c.timer = c.maxTime;
                c.mesh.position.copy(c.startPos);
                levelState.platforms.push(c.mesh);
                c.mesh.material.opacity = 1.0;
            }
        } else if (c.isSteppedOn) {
            // Decay timer
            c.timer -= delta;
            
            // Shaking vibration
            const shake = 0.05 * (1.0 - c.timer / c.maxTime);
            c.mesh.position.x = c.startPos.x + (Math.random() - 0.5) * shake;
            c.mesh.position.z = c.startPos.z + (Math.random() - 0.5) * shake;
            c.mesh.material.opacity = Math.max(0.2, c.timer / c.maxTime);
            
            if (c.timer <= 0) {
                c.isCrumbled = true;
                c.respawnTimer = 4.0; // 4 seconds regeneration
                c.mesh.position.y = -100; // hide it far away
                
                // Remove from collidable list
                const idx = levelState.platforms.indexOf(c.mesh);
                if (idx > -1) levelState.platforms.splice(idx, 1);
            }
        }
    });
}

export function updateCheckpoints(players, uiCallbacks) {
    if (gameState.mode !== 'teamwork') return;
    const player1Bounds = getPlayerBounds(players[0].object);
    const player2Bounds = getPlayerBounds(players[1].object);
    
    levelState.checkpoints.forEach(checkpoint => {
        if (checkpoint.activated) return;
        const door1Bounds = getObjectBounds(checkpoint.pair[0]);
        const door2Bounds = getObjectBounds(checkpoint.pair[1]);
        if (checkCollision(player1Bounds, door1Bounds) && checkCollision(player2Bounds, door2Bounds)) {
            checkpoint.activated = true;
            const spawnPoint = checkpoint.spawnPoint;
            players[0].spawnPoint.copy(spawnPoint);
            players[1].spawnPoint.copy(spawnPoint);
            
            gameState.highestLevelUnlocked = Math.max(gameState.highestLevelUnlocked, gameState.currentLevelIndex + 1);
            checkpoint.pair[0].material.color.set(0x10b981);
            checkpoint.pair[1].material.color.set(0x10b981);
            uiCallbacks.saveProgress();
        }
    });
}

export function checkTeamworkWin(players, uiCallbacks) {
    const allGemsCollected = gameState.redCollected >= levelState.totalRedGems &&
                             gameState.blueCollected >= levelState.totalBlueGems &&
                             gameState.neutralCollected >= levelState.totalNeutralGems;
                             
    if (gameState.mode !== 'teamwork' || gameState.raceFinished || levelState.goals.length < 2 || !allGemsCollected) return;

    const fireboyGoal = levelState.goals.find(g => g.player === 0)?.object;
    const watergirlGoal = levelState.goals.find(g => g.player === 1)?.object;

    if (!fireboyGoal || !watergirlGoal) return;

    const player1Bounds = getPlayerBounds(players[0].object);
    const player2Bounds = getPlayerBounds(players[1].object);

    const fireboyAtGoal = checkCollision(player1Bounds, getObjectBounds(fireboyGoal));
    const watergirlAtGoal = checkCollision(player2Bounds, getObjectBounds(watergirlGoal));

    if (fireboyAtGoal && watergirlAtGoal) {
        gameState.raceFinished = true;
        fireboyGoal.material.color.set(0x10b981);
        fireboyGoal.material.emissive.set(0x10b981);
        watergirlGoal.material.color.set(0x10b981);
        watergirlGoal.material.emissive.set(0x10b981);
        uiCallbacks.triggerWinner();
    }
}
