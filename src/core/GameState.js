export const gameState = {
    mode: 'none', // 'teamwork' or 'competition'
    status: 'menu', // 'menu', 'playing', 'paused', 'winner', 'countdown'
    currentLevelIndex: 0,
    highestLevelUnlocked: 0,
    raceFinished: false,
    
    // Collected counts
    redCollected: 0,
    blueCollected: 0,
    neutralCollected: 0,
    
    // Spawn checkpoint references
    savedSpawnPoint: null
};

export function resetGameScores() {
    gameState.redCollected = 0;
    gameState.blueCollected = 0;
    gameState.neutralCollected = 0;
    gameState.raceFinished = false;
}
