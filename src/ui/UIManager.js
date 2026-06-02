import { gameState } from '../core/GameState.js';
import { levelState } from '../levels/LevelBuilder.js';
import { teamworkLevels, competitionLevels, ruinsLevels } from '../levels/levelData.js';

class UIManager {
    constructor() {
        this.mainMenu = null;
        this.submenu = null;
        this.levelSelectMenu = null;
        this.confirmationDialog = null;
        this.winnerScreen = null;
        this.gameContainer = null;
        this.pauseMenu = null;
        this.countdown = null;
        
        this.player1GemUI = null;
        this.player2GemUI = null;
        this.winnerText = null;
        this.winnerSubtext = null;
        
        // Buttons
        this.resumeGameButton = null;
        this.startGameButton = null;
        this.nextLevelButton = null;
    }
    
    bindDOM() {
        this.mainMenu = document.getElementById('main-menu');
        this.submenu = document.getElementById('submenu');
        this.levelSelectMenu = document.getElementById('level-select-menu');
        this.confirmationDialog = document.getElementById('confirmation-dialog');
        this.winnerScreen = document.getElementById('winner-screen');
        this.gameContainer = document.getElementById('game-container');
        this.pauseMenu = document.getElementById('pause-menu');
        this.countdown = document.getElementById('countdown');
        
        this.player1GemUI = document.getElementById('player1-gem-ui');
        this.player2GemUI = document.getElementById('player2-gem-ui');
        this.winnerText = document.getElementById('winner-text');
        this.winnerSubtext = document.getElementById('winner-subtext');
        
        this.resumeGameButton = document.getElementById('resume-game-button');
        this.startGameButton = document.getElementById('start-game-button');
        this.nextLevelButton = document.getElementById('next-level-button');
    }
    
    showScreen(screenId) {
        const screens = [
            this.mainMenu, this.submenu, this.levelSelectMenu, 
            this.gameContainer, this.confirmationDialog, this.winnerScreen
        ];
        screens.forEach(s => {
            if (s) s.classList.add('hidden');
        });
        
        const target = document.getElementById(screenId);
        if (target) target.classList.remove('hidden');
    }
    
    updateSubmenuButtons() {
        // Toggle visibility of start game vs resume game
        const hasSaved = localStorage.getItem('3dup-up_progress') !== null;
        if (hasSaved) {
            if (this.resumeGameButton) this.resumeGameButton.classList.remove('hidden');
            if (this.startGameButton) this.startGameButton.classList.remove('hidden');
        } else {
            if (this.resumeGameButton) this.resumeGameButton.classList.add('hidden');
            if (this.startGameButton) this.startGameButton.classList.remove('hidden');
        }
    }
    
    showLevelSelect(mode, onLevelSelected) {
        gameState.mode = mode;
        const grid = document.getElementById('level-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        const title = document.getElementById('level-select-title');
        if (title) {
            if (mode === 'teamwork') title.textContent = 'Survival Levels';
            else if (mode === 'competition') title.textContent = '1 vs 1 Levels';
            else if (mode === 'ruins') title.textContent = 'Ruins Levels';
        }
        
        let levels;
        if (mode === 'teamwork') levels = teamworkLevels;
        else if (mode === 'competition') levels = competitionLevels;
        else if (mode === 'ruins') levels = ruinsLevels;
        
        levels.forEach((lvl, idx) => {
            const btn = document.createElement('button');
            btn.className = 'level-card-button';
            btn.textContent = lvl.name;
            
            // Check progression locks for teamwork mode
            if (mode === 'teamwork' && idx > gameState.highestLevelUnlocked) {
                btn.disabled = true;
                btn.textContent += ' (Locked)';
                btn.style.opacity = '0.5';
                btn.style.cursor = 'not-allowed';
            } else {
                btn.addEventListener('click', () => {
                    onLevelSelected(idx);
                });
            }
            grid.appendChild(btn);
        });
        
        this.showScreen('level-select-menu');
    }
    
    updateHUD() {
        if (!this.player1GemUI || !this.player2GemUI) return;
        const neutralText = levelState.totalNeutralGems > 0 
            ? `<br>Neutral: <span style="color: #cccccc;">${gameState.neutralCollected} / ${levelState.totalNeutralGems}</span>` 
            : '';
            
        this.player1GemUI.innerHTML = `Gems: <span style="color: #ff5555;">${gameState.redCollected} / ${levelState.totalRedGems}</span>` + neutralText;
        this.player2GemUI.innerHTML = `Gems: <span style="color: #5599ff;">${gameState.blueCollected} / ${levelState.totalBlueGems}</span>` + neutralText;
    }
    
    showWinner(winnerIndex, onRestart, onNext) {
        if (gameState.mode === 'competition') {
            const winnerName = winnerIndex === 0 ? 'Fireboy' : 'Watergirl';
            this.winnerText.textContent = `${winnerName} Wins!`;
            this.winnerSubtext.textContent = 'First to the finish line!';
            if (this.nextLevelButton) this.nextLevelButton.classList.add('hidden');
        } else {
            this.winnerText.textContent = 'Level Complete!';
            this.winnerSubtext.textContent = 'You reached the goal together!';
            
            if (gameState.currentLevelIndex < teamworkLevels.length - 1) {
                if (this.nextLevelButton) {
                    this.nextLevelButton.classList.remove('hidden');
                    this.nextLevelButton.textContent = 'Next Level';
                }
            } else {
                if (this.nextLevelButton) this.nextLevelButton.classList.add('hidden');
                this.winnerText.textContent = 'Campaign Completed!';
                this.winnerSubtext.textContent = 'Amazing teamwork! You conquered all levels!';
            }
        }
        this.showScreen('winner-screen');
    }
    
    showCountdown(num, onComplete) {
        if (!this.countdown) return;
        this.countdown.textContent = num > 0 ? num : 'GO!';
        this.countdown.classList.remove('hidden');
    }
    
    hideCountdown() {
        if (this.countdown) this.countdown.classList.add('hidden');
    }
}

export const ui = new UIManager();
