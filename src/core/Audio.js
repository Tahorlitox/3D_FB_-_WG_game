import * as THREE from 'three';

class AudioManager {
    constructor() {
        this.listener1 = new THREE.AudioListener();
        this.listener2 = new THREE.AudioListener();
        
        this.jumpFbSound = null;
        this.jumpWgSound = null;
        this.survivalMusic = null;
        this.competitionMusic = null;
        this.collectSound = null;
        
        this.audioLoader = new THREE.AudioLoader();
    }
    
    init(camera1, camera2) {
        camera1.add(this.listener1);
        camera2.add(this.listener2);
        
        this.jumpFbSound = new THREE.Audio(this.listener1);
        this.jumpWgSound = new THREE.Audio(this.listener2);
        this.survivalMusic = new THREE.Audio(this.listener1);
        this.competitionMusic = new THREE.Audio(this.listener1);
        this.collectSound = new THREE.Audio(this.listener1);
        
        // Load sounds and tolerate failures/missing assets gracefully
        this.loadSound(this.jumpFbSound, 'JumpFb.mp3', 0.4);
        this.loadSound(this.jumpWgSound, 'JumpWg.mp3', 0.4);
        this.loadSound(this.survivalMusic, 'SurvivalMusic1.mp3', 0.4, true);
        this.loadSound(this.competitionMusic, 'CompetitionMusic.mp3', 0.4, true);
        this.loadSound(this.collectSound, 'collect.mp3', 0.6);
    }
    
    loadSound(audioObject, url, volume, loop = false) {
        this.audioLoader.load(
            url, 
            (buffer) => {
                audioObject.setBuffer(buffer);
                audioObject.setVolume(volume);
                if (loop) audioObject.setLoop(true);
            },
            undefined,
            (error) => {
                console.warn(`Audio asset failed to load: ${url}. Continuing with muted sound.`, error);
            }
        );
    }
    
    playJump(playerIndex) {
        const sound = (playerIndex === 0) ? this.jumpFbSound : this.jumpWgSound;
        if (sound && sound.buffer) {
            if (sound.isPlaying) sound.stop();
            sound.play();
        }
    }
    
    playCollect() {
        if (this.collectSound && this.collectSound.buffer) {
            if (this.collectSound.isPlaying) this.collectSound.stop();
            this.collectSound.play();
        }
    }
    
    playMusic(mode) {
        this.stopMusic();
        if (mode === 'teamwork' && this.survivalMusic && this.survivalMusic.buffer) {
            this.survivalMusic.play();
        } else if (mode === 'competition' && this.competitionMusic && this.competitionMusic.buffer) {
            this.competitionMusic.play();
        }
    }
    
    pauseMusic() {
        if (this.survivalMusic && this.survivalMusic.isPlaying) this.survivalMusic.pause();
        if (this.competitionMusic && this.competitionMusic.isPlaying) this.competitionMusic.pause();
    }
    
    resumeMusic(mode) {
        if (mode === 'teamwork' && this.survivalMusic && this.survivalMusic.buffer && !this.survivalMusic.isPlaying) {
            this.survivalMusic.play();
        } else if (mode === 'competition' && this.competitionMusic && this.competitionMusic.buffer && !this.competitionMusic.isPlaying) {
            this.competitionMusic.play();
        }
    }
    
    stopMusic() {
        if (this.survivalMusic && this.survivalMusic.isPlaying) this.survivalMusic.stop();
        if (this.competitionMusic && this.competitionMusic.isPlaying) this.competitionMusic.stop();
    }
}

export const audio = new AudioManager();
