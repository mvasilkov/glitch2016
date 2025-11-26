/// <reference path="couch.d.ts" />

// GameMode enum definition (to be compiled to JavaScript)
enum GameMode {
    ScoreAttack,
    Endless,
    TimeAttack
}

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const gameModeScreen = <HTMLElement>document.getElementById('gameMode')
const scoreModeButton = <HTMLElement>document.getElementById('scoreMode')
const endlessModeButton = <HTMLElement>document.getElementById('endlessMode')
const timeModeButton = <HTMLElement>document.getElementById('timeMode')
const backToHomeButton = <HTMLElement>document.getElementById('backToHome')
const modeInfoScreen = <HTMLElement>document.getElementById('modeInfo')
const modeTitle = <HTMLElement>document.getElementById('modeTitle')
const modeDescription = <HTMLElement>document.getElementById('modeDescription')
const startGameButton = <HTMLElement>document.getElementById('startGame')
const backToModeSelectButton = <HTMLElement>document.getElementById('backToModeSelect')
const endScreen = <HTMLElement>document.getElementById('end')
const endTitle = <HTMLElement>document.getElementById('endTitle')
const endMessage = <HTMLElement>document.getElementById('endMessage')
const endStats = <HTMLElement>document.getElementById('endStats')
const resetButton = <HTMLElement>document.getElementById('reset')



let currentGameMode: GameMode | null = null
let gameStartTime: number = 0
let gameEndTime: number = 0
let score: number = 0
let mergeCount: number = 0
let timeLimit: number = 0 // in seconds

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

gameModeScreen.addEventListener('mousedown', cancel)
gameModeScreen.addEventListener('touchstart', cancel)

modeInfoScreen.addEventListener('mousedown', cancel)
modeInfoScreen.addEventListener('touchstart', cancel)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', showGameModeSelect)
startButton.addEventListener('touchstart', showGameModeSelect)

scoreModeButton.addEventListener('mousedown', () => showModeInfo(GameMode.ScoreAttack))
scoreModeButton.addEventListener('touchstart', () => showModeInfo(GameMode.ScoreAttack))

endlessModeButton.addEventListener('mousedown', () => showModeInfo(GameMode.Endless))
endlessModeButton.addEventListener('touchstart', () => showModeInfo(GameMode.Endless))

timeModeButton.addEventListener('mousedown', () => showModeInfo(GameMode.TimeAttack))
timeModeButton.addEventListener('touchstart', () => showModeInfo(GameMode.TimeAttack))

backToHomeButton.addEventListener('mousedown', showHomeScreen)
backToHomeButton.addEventListener('touchstart', showHomeScreen)

startGameButton.addEventListener('mousedown', startGame)
startGameButton.addEventListener('touchstart', startGame)

backToModeSelectButton.addEventListener('mousedown', showGameModeSelect)
backToModeSelectButton.addEventListener('touchstart', showGameModeSelect)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

function cancel(event: Event) {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
        event.stopPropagation()
    }
}

function showHomeScreen() {
    startScreen.style.display = 'block'
    gameModeScreen.style.display = 'none'
    modeInfoScreen.style.display = 'none'
    endScreen.style.display = 'none'
}

function showGameModeSelect() {
    startScreen.style.display = 'none'
    gameModeScreen.style.display = 'block'
    modeInfoScreen.style.display = 'none'
    endScreen.style.display = 'none'
}

function showModeInfo(mode: GameMode) {
    currentGameMode = mode
    gameModeScreen.style.display = 'none'
    modeInfoScreen.style.display = 'block'
    
    switch (mode) {
        case GameMode.ScoreAttack:
            modeTitle.textContent = 'Score Attack'
            modeDescription.textContent = 'Try to get as high a score as possible within the time limit. You can choose 1, 3, 5, or 10 minutes. The game ends when time runs out.'
            timeLimit = 300 // default 5 minutes
            break
        case GameMode.Endless:
            modeTitle.textContent = 'Endless Mode'
            modeDescription.textContent = 'Play indefinitely without time limits. The game ends when you can no longer move pieces or when they pile up to the top. Perfect for practice and exploration.'
            timeLimit = 0
            break
        case GameMode.TimeAttack:
            modeTitle.textContent = 'Time Attack'
            modeDescription.textContent = 'Merge as many pieces as possible within the time limit. You can choose 1, 2, 3, or 5 minutes. Your score is based on both the number of merges and the total score.'
            timeLimit = 180 // default 3 minutes
            break
    }
}

function startGame() {
    if (!currentGameMode) return
    
    modeInfoScreen.style.display = 'none'
    
    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
    
    // Initialize game state
    score = 0
    mergeCount = 0
    gameStartTime = Date.now()
    gameEndTime = 0
    
    // Start game loop
    init()
}

function gameover() {
    gameEndTime = Date.now()
    const gameDuration = (gameEndTime - gameStartTime) / 1000
    
    // Calculate final stats
    const seconds = Math.floor(gameDuration % 60)
    let stats = `Score: ${score}<br>Merges: ${mergeCount}<br>Time: ${Math.floor(gameDuration / 60)}:${seconds < 10 ? '0' + seconds : seconds}`
    
    // Update end screen
    endTitle.textContent = 'Game Over'
    endMessage.textContent = getGameOverMessage(currentGameMode!)
    endStats.innerHTML = stats
    endScreen.style.display = 'block'

    aa.play('win')
    
    // Save best score to local storage
    saveBestScore(currentGameMode!, score, mergeCount, gameDuration)
}

function getGameOverMessage(mode: GameMode): string {
    switch (mode) {
        case GameMode.ScoreAttack:
            return 'Time is up! Your final score is shown below.'
        case GameMode.Endless:
            return 'You can no longer move pieces or they have piled up to the top. Great job!'
        case GameMode.TimeAttack:
            return 'Time is up! Your final merge count and score are shown below.'
        default:
            return 'Game over!'
    }
}

function saveBestScore(mode: GameMode, score: number, mergeCount: number, duration: number) {
    const modeNames = ['ScoreAttack', 'Endless', 'TimeAttack']
    const key = `best_${modeNames[mode]}`
    const bestScore = localStorage.getItem(key)
    
    if (!bestScore || score > JSON.parse(bestScore).score) {
        const data = {
            score: score,
            mergeCount: mergeCount,
            duration: duration,
            date: new Date().toISOString()
        }
        localStorage.setItem(key, JSON.stringify(data))
    }
}

function reset() {
    endScreen.style.display = 'none'
    showHomeScreen()

    aa.play('new')

    bodies = []
    vertices = []
    constraints = []

    draggingPoint = null
    pointer.dragging = false

    currentGameMode = null
    gameStartTime = 0
    gameEndTime = 0
    score = 0
    mergeCount = 0
    timeLimit = 0
}

function getRemainingTime(): number {
    if (timeLimit <= 0) return -1 // endless mode
    const elapsed = (Date.now() - gameStartTime) / 1000
    return Math.max(0, timeLimit - elapsed)
}

function isGameOver(): boolean {
    if (!currentGameMode) return false
    
    const mode: GameMode = currentGameMode;
    
    switch (mode as GameMode) {
        case GameMode.ScoreAttack:
        case GameMode.TimeAttack:
            return getRemainingTime() <= 0
        case GameMode.Endless:
            // TODO: Implement endless mode game over conditions (no moves left or pieces piled to top)
            return false
        default:
            return false
    }
}
