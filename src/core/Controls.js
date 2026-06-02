import * as THREE from 'three';

class ControlsManager {
    constructor() {
        this.keys = {};
        this.cameraOffset = new THREE.Vector3(0, 5, 8);
        this.minZoom = 5;
        this.maxZoom = 20;
        this.zoomSpeed = 0.01;
    }
    
    init() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
        
        window.addEventListener('wheel', (e) => {
            // Only adjust zoom when active in game
            const zoomSpeed = 0.01;
            let currentLength = this.cameraOffset.length();
            let newLength = currentLength + e.deltaY * zoomSpeed;
            this.cameraOffset.setLength(Math.max(this.minZoom, Math.min(this.maxZoom, newLength)));
        });
    }
    
    isPressed(keyName) {
        return !!this.keys[keyName.toLowerCase()];
    }
    
    reset() {
        this.keys = {};
    }
}

export const controls = new ControlsManager();
