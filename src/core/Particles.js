import * as THREE from 'three';

class ParticleSystem {
    constructor() {
        this.scene = null;
        this.particles = [];
        this.boxGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    }
    
    init(scene) {
        this.scene = scene;
        this.clear();
    }
    
    spawn(pos, color, speedScale = 1) {
        if (!this.scene) return;
        const mat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9 });
        const mesh = new THREE.Mesh(this.boxGeo, mat);
        mesh.position.copy(pos);
        this.scene.add(mesh);
        
        this.particles.push({
            mesh: mesh,
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.08 * speedScale,
                (Math.random() * 0.1 + 0.04) * speedScale,
                (Math.random() - 0.5) * 0.08 * speedScale
            ),
            life: 1.0,
            decay: 0.02 + Math.random() * 0.02
        });
    }
    
    triggerGemBurst(pos, type) {
        let color = 0xffffff;
        if (type === 'fire') color = 0xff5555;
        else if (type === 'water') color = 0x5599ff;
        else if (type === 'neutral') color = 0x888888;
        
        for (let i = 0; i < 15; i++) {
            this.spawn(pos, color, 1.2);
        }
    }
    
    triggerSpawnBurst(pos, type) {
        let color = (type === 'fire') ? 0xff3300 : ((type === 'water') ? 0x3366ff : 0xf1c40f);
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const radius = 0.4;
            const pPos = pos.clone().add(new THREE.Vector3(Math.cos(angle) * radius, 0.2, Math.sin(angle) * radius));
            this.spawn(pPos, color, 0.5);
            
            if (this.particles.length > 0) {
                this.particles[this.particles.length - 1].velocity.set(
                    Math.cos(angle) * 0.03,
                    Math.random() * 0.08 + 0.04,
                    Math.sin(angle) * 0.03
                );
            }
        }
    }
    
    update() {
        if (!this.scene) return;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.mesh.position.add(p.velocity);
            p.velocity.y -= 0.002; 
            p.life -= p.decay;
            p.mesh.material.opacity = p.life;
            p.mesh.scale.setScalar(p.life);
            
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                p.mesh.material.dispose();
                this.particles.splice(i, 1);
            }
        }
    }
    
    updateSteam(pos1, pos2) {
        if (!this.scene) return;
        const dist = pos1.distanceTo(pos2);
        if (dist < 2.5) {
            const midPos = new THREE.Vector3().addVectors(pos1, pos2).multiplyScalar(0.5);
            midPos.y += 0.8; 
            if (Math.random() < 0.25) {
                const pMat = new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.5 });
                const pMesh = new THREE.Mesh(this.boxGeo, pMat);
                pMesh.position.copy(midPos).add(new THREE.Vector3(
                    (Math.random() - 0.5) * 0.4,
                    (Math.random() - 0.5) * 0.4,
                    (Math.random() - 0.5) * 0.4
                ));
                this.scene.add(pMesh);
                this.particles.push({
                    mesh: pMesh,
                    velocity: new THREE.Vector3(
                        (Math.random() - 0.5) * 0.02, 
                        Math.random() * 0.03 + 0.02, 
                        (Math.random() - 0.5) * 0.02
                    ),
                    life: 0.8,
                    decay: 0.015 + Math.random() * 0.01
                });
            }
        }
    }
    
    clear() {
        if (this.scene) {
            this.particles.forEach(p => {
                this.scene.remove(p.mesh);
                p.mesh.material.dispose();
            });
        }
        this.particles = [];
    }
}

export const particles = new ParticleSystem();
