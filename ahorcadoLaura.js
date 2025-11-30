// ===================================
// 1. CONFIGURACIÓN Y RECURSOS
// ===================================

const AUDIO = {
    bgMusic: 'assets/audio/puppet_box.mp3', 
    jumpscare: 'assets/audio/fnaf_scream.mp3',
    win: 'assets/audio/souls_freed.mp3' // Audio de victoria
};

const IMAGES = {
    win: 'assets/img/souls_freed.png', // Imagen de almas liberadas
    jumpscares: {
        freddy: 'assets/img/freddy_jumpscare.gif',
        bonnie: 'assets/img/bonnie_jumpscare.gif',
        chica: 'assets/img/chica_jumpscare.gif',
        foxy: 'assets/img/foxy_jumpscare.gif',
        springtrap: 'assets/img/springtrap_jumpscare.gif',
        puppet: 'assets/img/puppet_jumpscare.gif'
    }
};

const WORDS = {
    FNAF_1: ["FREDDY", "CHICA", "BONNIE", "FOXY", "PIZZA", "OFICINA", "CAMARA", "MUERTES", "ENDOSKELETO", "MANGLO"],
    FNAF_2: ["MANGLE", "TOY", "PUPPET", "BALOON", "MUSICMAN", "VENTILACION", "MASCARA", "NOCHE", "JEREMY", "PHONEGUY"],
    GENERAL: ["TERROR", "NOCHE", "MIEDO", "SALTO", "ANIMA", "JUEGO", "OSCURO", "PUERTA", "VENTILADOR", "PELUCHE"]
};

let selectedWord = '';
let guessedLetters = [];
let mistakes = 0;
const maxMistakes = 12; 
let currentHangman = ''; 

// Referencias del DOM
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const wordDisplay = document.getElementById('word-display');
const guessedLettersDisplay = document.getElementById('guessed-letters');
const messageDisplay = document.getElementById('message');
const guessInput = document.getElementById('guess-input');
const guessButton = document.getElementById('guess-button');
const restartButton = document.getElementById('restart-button');
const hangmanFigure = document.getElementById('hangman-figure');
const mistakesLeftDisplay = document.getElementById('mistakes-left');
const jumpscareEffect = document.getElementById('jumpscare-effect');
const jumpscareImage = document.getElementById('jumpscare-image');

const bgMusic = document.getElementById('bg-music');
const jumpscareSound = document.getElementById('jumpscare-sound');
const winSound = document.getElementById('win-sound');

// Configurar audio
bgMusic.src = AUDIO.bgMusic;
jumpscareSound.src = AUDIO.jumpscare;
winSound.src = AUDIO.win;

// ===================================
// 2. LÓGICA DE FLUJO DE JUEGO
// ===================================

function showGameScreen() {
    startScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    resultScreen.classList.add('hidden');
    
    // Iniciar música de fondo
    try {
        bgMusic.volume = 0.4;
        bgMusic.play().catch(e => {
            console.warn("No se pudo reproducir la música automáticamente:", e);
        });
    } catch (e) {
        console.warn("Error al iniciar la música:", e);
    }
}

function setupGame() {
    const category = document.getElementById('category-select').value;
    currentHangman = document.getElementById('hangman-select').value;

    const wordPool = WORDS[category];
    selectedWord = wordPool[Math.floor(Math.random() * wordPool.length)];
    
    mistakes = 0;
    guessedLetters = [];
    messageDisplay.textContent = '¡Adivina la palabra y sobrevive la noche!';
    guessInput.value = '';
    guessedLettersDisplay.textContent = '';
    mistakesLeftDisplay.textContent = maxMistakes;
    guessInput.disabled = false;
    guessButton.disabled = false;
    
    // Crear las 12 partes del animatrónico
    hangmanFigure.innerHTML = ''; 
    for (let i = 0; i < maxMistakes; i++) {
        const part = document.createElement('div');
        part.className = `figure-part ${currentHangman}-part-${i}`; 
        part.id = `part-${i}`;
        hangmanFigure.appendChild(part);
    }
    
    updateWordDisplay();
    showGameScreen();
}

function updateWordDisplay() {
    let display = '';
    let wordGuessed = true;
    
    for (const letter of selectedWord) {
        if (guessedLetters.includes(letter)) {
            display += letter + ' ';
        } else {
            display += '_ ';
            wordGuessed = false;
        }
    }
    wordDisplay.textContent = display.trim();
    
    if (wordGuessed) {
        endGame(true);
    }
}

function handleGuess() {
    const guess = guessInput.value.toUpperCase().trim();
    guessInput.value = '';

    if (guess.length !== 1 || !/[A-Z]/.test(guess)) {
        messageDisplay.textContent = '¡Letra inválida!';
        return;
    }
    
    if (guessedLetters.includes(guess)) {
        messageDisplay.textContent = '¡Letra ya usada!';
        return;
    }

    guessedLetters.push(guess);
    guessedLettersDisplay.textContent = guessedLetters.join(', ');

    if (selectedWord.includes(guess)) {
        messageDisplay.textContent = `¡Correcto! Letra "${guess}" encontrada.`;
        updateWordDisplay();
    } else {
        mistakes++;
        mistakesLeftDisplay.textContent = maxMistakes - mistakes;
        messageDisplay.textContent = `¡Fallo! ${currentHangman.toUpperCase()} está un paso más cerca.`;
        drawHangmanPart();
        
        if (mistakes >= maxMistakes) {
            endGame(false);
        }
    }
}

function drawHangmanPart() {
    const partToDraw = document.getElementById(`part-${mistakes - 1}`);
    if (partToDraw) {
        partToDraw.style.display = 'block';
    }
}

// ===================================
// 3. FINALES DEL JUEGO
// ===================================

function endGame(win) {
    guessInput.disabled = true;
    guessButton.disabled = true;
    bgMusic.pause();

    if (win) {
        endGameWin();
    } else {
        endGameLose();
    }
}

function endGameWin() {
    document.getElementById('result-text').textContent = "🎉 ¡HAS SOBREVIVIDO! ALMAS LIBERADAS. 🎉";
    document.getElementById('result-image').src = IMAGES.win;
    document.getElementById('result-text').style.color = '#4CAF50'; 
    
    // Reproducir sonido de victoria
    try {
        winSound.volume = 0.7;
        winSound.play();
    } catch (e) {
        console.warn("Error al reproducir sonido de victoria:", e);
    }
    
    resultScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
}

function endGameLose() {
    document.getElementById('result-text').textContent = `💀 ¡GAME OVER! LA PALABRA ERA ${selectedWord}. 💀`;
    document.getElementById('result-image').src = IMAGES.win; // Usar imagen de victoria como placeholder
    document.getElementById('result-text').style.color = 'var(--primary-color)'; 
    
    // Activar efecto de jumpscare
    triggerJumpscare();
    
    // Mostrar pantalla de resultado después del jumpscare
    setTimeout(() => {
        resultScreen.classList.remove('hidden');
        gameScreen.classList.add('hidden');
    }, 2000);
}

function triggerJumpscare() {
    // Detener música de fondo
    bgMusic.pause();
    
    // Obtener jumpscare específico del animatrónico seleccionado
    let jumpscareImageUrl = IMAGES.jumpscares[currentHangman] || IMAGES.jumpscares.puppet;
    
    // Reproducir sonido de jumpscare
    try {
        jumpscareSound.volume = 1.0;
        jumpscareSound.play();
    } catch (e) {
        console.warn("Error al reproducir jumpscare:", e);
    }
    
    // Mostrar imagen de jumpscare
    jumpscareImage.src = jumpscareImageUrl;
    jumpscareImage.style.display = 'block';
    
    // Efecto de parpadeo
    let flashCount = 0;
    const flashInterval = setInterval(() => {
        jumpscareEffect.style.opacity = flashCount % 2 === 0 ? '0.8' : '0';
        flashCount++;
        
        if (flashCount >= 6) {
            clearInterval(flashInterval);
            jumpscareEffect.style.opacity = '0';
            jumpscareImage.style.display = 'none';
        }
    }, 200);
}

// ===================================
// 4. EVENT LISTENERS
// ===================================

document.getElementById('start-game-button').addEventListener('click', setupGame);
guessButton.addEventListener('click', handleGuess);
restartButton.addEventListener('click', () => {
    resultScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    bgMusic.pause();
    winSound.pause();
});

guessInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        handleGuess();
    }
});

// Permitir interacción con la música después de un gesto del usuario
document.addEventListener('click', function() {
    // Intentar reproducir música después de la interacción del usuario
    if (bgMusic.paused && !startScreen.classList.contains('hidden')) {
        bgMusic.play().catch(e => console.log("No se pudo reproducir la música:", e));
    }
}, { once: true });