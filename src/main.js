import * as THREE from 'three';
import { audio } from './core/Audio.js';
import { controls } from './core/Controls.js';
import { renderer, scene } from './core/Renderer.js';
import { particles } from './core/Particles.js';
import { builder, levelState } from './levels/LevelBuilder.js';
import { ui } from './ui/UIManager.js';
import { gameState, resetGameScores } from './core/GameState.js';
import { createPlayer, resetPlayerAnimation } from './entities/Player.js';
import * as Physics from './core/Physics.js';
import { teamworkLevels, competitionLevels, ruinsLevels } from './levels/levelData.js';

// --- GAME INITIALIZATION ---
let animationFrameId = null;

// Initialize players
const player1Obj = createPlayer(0xff3300, 'fire');
const player2Obj = createPlayer(0x3366ff, 'water');
scene.add(player1Obj);
scene.add(player2Obj);

const players = [
    { 
        object: player1Obj, 
        velocityY: 0, 
        isGrounded: true, 
        groundedOn: null, 
        spawnPoint: new THREE.Vector3(-2, 0.5, 0), 
        controls: { forward: 'w', back: 's', left: 'a', right: 'd', jump: ' ', interact: 'e' }, 
        type: 'fire', 
        name: 'Fireboy', 
        walkPhase: 0,
        speedBoostTimer: 0
    },
    { 
        object: player2Obj, 
        velocityY: 0, 
        isGrounded: true, 
        groundedOn: null, 
        spawnPoint: new THREE.Vector3(2, 0.5, 0), 
        controls: { forward: 'arrowup', back: 'arrowdown', left: 'arrowleft', right: 'arrowright', jump: 'shift', interact: 'enter' }, 
        type: 'water', 
        name: 'Watergirl', 
        walkPhase: 0,
        speedBoostTimer: 0
    }
];

// Reusable invisible walls and ceiling for bounding collisions (replaced visually by fog and skybox)
const invisibleMaterial = new THREE.MeshBasicMaterial({ visible: false });
const wallHeight = 50;
const worldSize = 120;

// Ceiling
const ceiling = new THREE.Mesh(new THREE.BoxGeometry(worldSize, 1, worldSize), invisibleMaterial);
ceiling.position.y = wallHeight;
scene.add(ceiling);

// Back Wall (at z = -60)
const backWall = new THREE.Mesh(new THREE.BoxGeometry(worldSize, wallHeight, 1), invisibleMaterial);
backWall.position.set(0, wallHeight / 2, -worldSize / 2);
scene.add(backWall);

// Front Wall (at z = 60)
const frontWall = new THREE.Mesh(new THREE.BoxGeometry(worldSize, wallHeight, 1), invisibleMaterial);
frontWall.position.set(0, wallHeight / 2, worldSize / 2);
scene.add(frontWall);

// Left Wall (at x = -60)
const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1, wallHeight, worldSize), invisibleMaterial);
leftWall.position.set(-worldSize / 2, wallHeight / 2, 0);
scene.add(leftWall);

// Right Wall (at x = 60)
const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1, wallHeight, worldSize), invisibleMaterial);
rightWall.position.set(worldSize / 2, wallHeight / 2, 0);
scene.add(rightWall);

function loadProgress() {
    const savedLevel = localStorage.getItem('3dup-up_progress');
    const savedSpawn = localStorage.getItem('3dup-up_spawnPoint');
    
    if (savedLevel !== null) {
        gameState.highestLevelUnlocked = parseInt(savedLevel);
    } else {
        gameState.highestLevelUnlocked = 0;
    }
    
    if (savedSpawn) {
        gameState.savedSpawnPoint = JSON.parse(savedSpawn);
    } else {
        gameState.savedSpawnPoint = null;
    }
}

function saveProgress() {
    localStorage.setItem('3dup-up_progress', gameState.highestLevelUnlocked.toString());
    localStorage.setItem('3dup-up_spawnPoint', JSON.stringify(players[0].spawnPoint));
}

function startGame(mode, isResume) {
    gameState.mode = mode;
    loadProgress();
    
    let levels;
    if (mode === 'teamwork') levels = teamworkLevels;
    else if (mode === 'competition') levels = competitionLevels;
    else if (mode === 'ruins') levels = ruinsLevels;
    
    const activeLevelData = levels[gameState.currentLevelIndex];
    
    // Toggle player voxel vs realistic models
    const useRealistic = (mode === 'ruins');
    players.forEach(p => {
        const voxel = p.object.userData.voxelGroup;
        const realistic = p.object.userData.realisticGroup;
        if (voxel && realistic) {
            voxel.visible = !useRealistic;
            realistic.visible = useRealistic;
        }
    });

    // Configure Background environment matching the ruins theme
    if (mode === 'ruins') {
        scene.background = new THREE.Color(0x040d0a); // Deep dark mossy forest backdrop
        if (scene.fog) {
            scene.fog.color.setHex(0x040d0a);
            scene.fog.density = 0.045; // slightly thicker fog
        }
        renderer.ambientLight.color.setHex(0x10b981); // emerald moss light tint
        renderer.ambientLight.intensity = 0.55;
    } else {
        // Restore standard skybox and lighting
        scene.background = renderer.skyboxTexture;
        if (scene.fog) {
            scene.fog.color.setHex(0x0a100d);
            scene.fog.density = 0.035;
        }
        renderer.ambientLight.color.setHex(0xd1fae5);
        renderer.ambientLight.intensity = 0.4;
    }
    
    // Clear dynamic level items & rebuild
    builder.buildLevel(activeLevelData);
    
    // Put invisible walls back to platforms for physical bounding collisions
    levelState.platforms.push(ceiling, backWall, frontWall, leftWall, rightWall);
    
    // Configure Spawn points
    const spawn1Val = activeLevelData.spawn1 || [-2, 0.5, 0];
    const spawn2Val = activeLevelData.spawn2 || [2, 0.5, 0];
    
    players[0].spawnPoint.set(...spawn1Val);
    players[1].spawnPoint.set(...spawn2Val);
    
    if (isResume && gameState.savedSpawnPoint && mode === 'teamwork') {
        players[0].spawnPoint.copy(gameState.savedSpawnPoint);
        players[1].spawnPoint.copy(gameState.savedSpawnPoint);
    }
    
    // Reset player transforms
    players.forEach(p => {
        p.object.position.copy(p.spawnPoint);
        p.velocityY = 0;
        p.isGrounded = true;
        p.groundedOn = null;
        p.speedBoostTimer = 0;
        resetPlayerAnimation(p);
    });
    
    resetGameScores();
    ui.updateHUD();
    particles.clear();
    particles.triggerSpawnBurst(players[0].spawnPoint, 'fire');
    particles.triggerSpawnBurst(players[1].spawnPoint, 'water');
    
    audio.playMusic(mode);
    ui.showScreen('game-container');
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    
    if (mode === 'competition') {
        gameState.status = 'countdown';
        startCountdown();
    } else {
        gameState.status = 'playing';
        animate();
    }
}

function startCountdown() {
    let count = 3;
    ui.showCountdown(count);
    
    const interval = setInterval(() => {
        count--;
        ui.showCountdown(count);
        if (count <= -1) {
            clearInterval(interval);
            ui.hideCountdown();
            gameState.status = 'playing';
            animate();
        }
    }, 1000);
}

function togglePause() {
    if (gameState.status === 'playing') {
        gameState.status = 'paused';
        ui.pauseMenu.classList.remove('hidden');
        audio.pauseMusic();
    } else if (gameState.status === 'paused') {
        gameState.status = 'playing';
        ui.pauseMenu.classList.add('hidden');
        audio.resumeMusic(gameState.mode);
    }
}

function returnToMenu() {
    if (gameState.mode === 'teamwork') {
        saveProgress();
    }
    audio.stopMusic();
    ui.pauseMenu.classList.add('hidden');
    ui.showScreen('main-menu');
    gameState.status = 'menu';
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

// --- MAIN ANIMATE LOOP ---
const clock = new THREE.Clock();

function animate() {
    if (gameState.status !== 'playing' && gameState.status !== 'paused') return;
    animationFrameId = requestAnimationFrame(animate);
    
    const time = clock.getElapsedTime();
    
    if (gameState.status === 'playing') {
        // Update level items (float gems, pulse teleporters)
        builder.update(time);
        
        // Physics logic updates
        Physics.updateInteractiveObjects();
        Physics.updatePressurePlates(players);
        Physics.updateDoors();
        Physics.updatePushableObjects();
        Physics.updateDualPressurePlates(players);
        Physics.updateCrumblingPlatforms();
        
        // Update players
        const uiCallbacks = {
            updateHUD: () => ui.updateHUD(),
            triggerWinner: (index) => endGame(index)
        };
        players.forEach((player, index) => {
            Physics.updatePlayer(player, index, controls, particles, audio, uiCallbacks);
        });
        
        Physics.updateCheckpoints(players, { saveProgress: () => saveProgress() });
        Physics.checkTeamworkWin(players, { triggerWinner: () => endGame() });
        
        // Particles
        particles.update();
        particles.updateSteam(players[0].object.position, players[1].object.position);
    }
    
    // Render split viewport splits
    renderer.render(players[0].object, players[1].object, levelState.platforms);
}

function endGame(winnerIndex) {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    audio.stopMusic();
    gameState.status = 'winner';
    
    ui.showWinner(winnerIndex, 
        () => startGame(gameState.mode, false),
        () => {
            gameState.currentLevelIndex++;
            startGame(gameState.mode, false);
        }
    );
}

// --- DOM BIND EVENTS ---
document.addEventListener('DOMContentLoaded', () => {
    // Bind UI elements
    ui.bindDOM();
    
    // Init rendering canvas
    const container = document.getElementById('game-container');
    renderer.init(container);
    
    // Init builder and particles with scene
    builder.init(scene);
    particles.init(scene);
    
    // Init Audio Context listener
    audio.init(renderer.camera1, renderer.camera2);
    
    // Init Controls keys
    controls.init();
    
    // Bind main menu clicks
    document.getElementById('teamwork-button').addEventListener('click', () => {
        gameState.mode = 'teamwork';
        loadProgress();
        ui.updateSubmenuButtons();
        ui.showScreen('submenu');
    });
    
    document.getElementById('competition-button').addEventListener('click', () => {
        ui.showLevelSelect('competition', (idx) => {
            gameState.currentLevelIndex = idx;
            startGame('competition', false);
        });
    });
    
    document.getElementById('ruins-button').addEventListener('click', () => {
        ui.showLevelSelect('ruins', (idx) => {
            gameState.currentLevelIndex = idx;
            startGame('ruins', false);
        });
    });
    
    document.getElementById('back-to-main-button').addEventListener('click', () => {
        ui.showScreen('main-menu');
    });
    
    document.getElementById('resume-game-button').addEventListener('click', () => {
        startGame('teamwork', true);
    });
    
    document.getElementById('start-game-button').addEventListener('click', () => {
        ui.showLevelSelect('teamwork', (idx) => {
            gameState.currentLevelIndex = idx;
            startGame('teamwork', false);
        });
    });
    
    document.getElementById('new-game-button').addEventListener('click', () => {
        ui.showScreen('confirmation-dialog');
    });
    
    document.getElementById('confirm-yes-button').addEventListener('click', () => {
        localStorage.removeItem('3dup-up_progress');
        localStorage.removeItem('3dup-up_spawnPoint');
        gameState.highestLevelUnlocked = 0;
        gameState.savedSpawnPoint = null;
        ui.showLevelSelect('teamwork', (idx) => {
            gameState.currentLevelIndex = idx;
            startGame('teamwork', false);
        });
    });
    
    document.getElementById('confirm-no-button').addEventListener('click', () => {
        ui.showScreen('submenu');
    });
    
    document.getElementById('level-back-button').addEventListener('click', () => {
        if (gameState.mode === 'teamwork') {
            ui.showScreen('submenu');
        } else {
            ui.showScreen('main-menu');
        }
    });
    
    document.getElementById('next-level-button').addEventListener('click', () => {
        gameState.currentLevelIndex++;
        startGame(gameState.mode, false);
    });
    
    document.getElementById('race-again-button').addEventListener('click', () => {
        startGame(gameState.mode, false);
    });
    
    document.getElementById('back-to-menu-button').addEventListener('click', () => {
        ui.showScreen('main-menu');
        gameState.status = 'menu';
    });
    
    // Pause menu clicks
    document.getElementById('resume-button').addEventListener('click', togglePause);
    document.getElementById('restart-checkpoint-button').addEventListener('click', () => {
        players.forEach(p => {
            p.object.position.copy(p.spawnPoint);
            p.velocityY = 0;
            p.isGrounded = true;
        });
        levelState.pushableObjects.forEach(obj => {
            obj.mesh.position.copy(obj.startPos);
            obj.velocity.set(0, 0, 0);
            obj.frameVelocity.set(0, 0, 0);
        });
        if (gameState.status === 'paused') togglePause();
    });
    document.getElementById('return-to-menu-button').addEventListener('click', returnToMenu);
    
    // Toggle Pause keys
    window.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === 'p' && (gameState.status === 'playing' || gameState.status === 'paused')) {
            togglePause();
        }
    });
    
    // Final progress load
    loadProgress();
});
