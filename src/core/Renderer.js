import * as THREE from 'three';
import { controls } from './Controls.js';

class RendererManager {
    constructor() {
        this.scene = new THREE.Scene();
        this.renderer = null;
        
        this.camera1 = null;
        this.camera2 = null;
        
        this.ambientLight = null;
        this.dirLight = null;
        
        this.smoothness = 0.05;
        this.skyboxTexture = null;
    }
    
    init(containerEl) {
        // 1. Setup Fog & Lights for Forest Temple atmosphere
        this.scene.fog = new THREE.FogExp2(0x0a100d, 0.035); // Dense forest mist
        
        // 2. Setup Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        containerEl.appendChild(this.renderer.domElement);
        
        // 3. Setup Cameras for split screen
        const aspect = (window.innerWidth / 2) / window.innerHeight;
        this.camera1 = new THREE.PerspectiveCamera(70, aspect, 0.1, 1000);
        this.camera2 = new THREE.PerspectiveCamera(70, aspect, 0.1, 1000);
        
        // 4. Lights with Forest Temple Greenish tint
        this.ambientLight = new THREE.AmbientLight(0xd1fae5, 0.4); // soft mossy green ambient
        this.scene.add(this.ambientLight);
        
        this.dirLight = new THREE.DirectionalLight(0xfffbeb, 1.2); // Warm sunlight beam
        this.dirLight.position.set(10, 30, 20);
        this.dirLight.castShadow = true;
        this.dirLight.shadow.mapSize.width = 1024;
        this.dirLight.shadow.mapSize.height = 1024;
        this.scene.add(this.dirLight);
        
        // 5. Skybox setup (with fallback)
        const cubeTextureLoader = new THREE.CubeTextureLoader();
        this.skyboxTexture = cubeTextureLoader.load([
            'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/px.jpg',
            'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/nx.jpg',
            'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/py.jpg',
            'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/ny.jpg',
            'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/pz.jpg',
            'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/nz.jpg'
        ], (tex) => {
            this.scene.background = tex;
        }, undefined, () => {
            // Fallback back to solid deep forest dark background
            this.scene.background = new THREE.Color(0x0a100d);
        });
        
        // 6. Handle resizing
        window.addEventListener('resize', () => this.onResize());
    }
    
    onResize() {
        if (!this.renderer) return;
        const width = window.innerWidth;
        const height = window.innerHeight;
        this.renderer.setSize(width, height);
        this.camera1.aspect = (width / 2) / height;
        this.camera1.updateProjectionMatrix();
        this.camera2.aspect = (width / 2) / height;
        this.camera2.updateProjectionMatrix();
    }
    
    updateCamera(camera, player, platforms) {
        const offset = controls.cameraOffset;
        const idealOffset = offset.clone().applyQuaternion(player.quaternion);
        let targetPosition = player.position.clone().add(idealOffset);
        
        // Camera raycasting to avoid clipping behind walls
        const playerHead = player.position.clone().add(new THREE.Vector3(0, 1, 0));
        const direction = targetPosition.clone().sub(playerHead).normalize();
        const distance = playerHead.distanceTo(targetPosition);
        
        const raycaster = new THREE.Raycaster(playerHead, direction, 0, distance);
        const intersects = raycaster.intersectObjects(platforms, false);
        
        if (intersects.length > 0) {
            targetPosition = intersects[0].point.clone().sub(direction.multiplyScalar(0.5));
        }
        
        camera.position.lerp(targetPosition, this.smoothness);
        
        const lookAtTarget = player.position.clone();
        lookAtTarget.y += 0.5;
        camera.lookAt(lookAtTarget);
    }
    
    render(player1Obj, player2Obj, platforms) {
        if (!this.renderer) return;
        
        // Update both camera transforms
        this.updateCamera(this.camera1, player1Obj, platforms);
        this.updateCamera(this.camera2, player2Obj, platforms);
        
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        
        this.renderer.setScissorTest(true);
        
        // Render Player 1 Left view
        this.renderer.setScissor(0, 0, screenWidth / 2, screenHeight);
        this.renderer.setViewport(0, 0, screenWidth / 2, screenHeight);
        this.renderer.render(this.scene, this.camera1);
        
        // Render Player 2 Right view
        this.renderer.setScissor(screenWidth / 2, 0, screenWidth / 2, screenHeight);
        this.renderer.setViewport(screenWidth / 2, 0, screenWidth / 2, screenHeight);
        this.renderer.render(this.scene, this.camera2);
        
        this.renderer.setScissorTest(false);
    }
}

export const renderer = new RendererManager();
export const scene = renderer.scene;
