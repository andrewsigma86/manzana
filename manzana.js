const gameContainer = document.querySelector('.game-container');
const boy = document.getElementById('boy');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const startScreen = document.getElementById('startScreen');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');

// Sonidos
const sounds = {
    background: new Audio('background.mp3'),
    collect: new Audio('collect.mp3'),
    lose: new Audio('lose.mp3'),
    gameOver: new Audio('gameover.mp3')
};

// Configurar sonidos
sounds.background.loop = true;
sounds.collect.volume = 0.7;
sounds.lose.volume = 0.7;
sounds.gameOver.volume = 0.9;

let score = 0;
let lives = 3;
let gameActive = false;
let apples = [];
let boyPosition = 50; // Porcentaje
let appleInterval;
let gameInterval;

// Iniciar juego
startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', restartGame);

function startGame() {
    startScreen.style.display = 'none';
    gameActive = true;
    sounds.background.play();
    
    // Iniciar generación de manzanas
    appleInterval = setInterval(createApple, 1500);
    
    // Bucle principal del juego
    gameInterval = setInterval(gameLoop, 20);
}

function gameLoop() {
    if (!gameActive) return;
    
    // Actualizar posición de las manzanas
    apples.forEach(apple => {
        const currentTop = parseFloat(apple.style.top);
        const newTop = currentTop + apple.speed;
        apple.style.top = newTop + 'px';
        
        // Verificar colisión con el niño
        const appleRect = apple.getBoundingClientRect();
        const boyRect = boy.getBoundingClientRect();
        
        if (
            appleRect.left < boyRect.right &&
            appleRect.right > boyRect.left &&
            appleRect.top < boyRect.bottom &&
            appleRect.bottom > boyRect.top
        ) {
            collectApple(apple);
        }
        
        // Verificar si llegó al suelo
        if (newTop > 550) {
            dropApple(apple);
        }
    });
}

function collectApple(apple) {
    apple.classList.add('apple-collected');
    sounds.collect.currentTime = 0;
    sounds.collect.play();
    
    setTimeout(() => {
        apple.remove();
    }, 300);
    
    score += 10;
    scoreElement.textContent = score;
    
    // Eliminar del array
    apples = apples.filter(a => a !== apple);
    
    // Aumentar dificultad
    if (score % 50 === 0) {
        clearInterval(appleInterval);
        const newDelay = Math.max(800, 1500 - score * 5);
        appleInterval = setInterval(createApple, newDelay);
    }
}

function dropApple(apple) {
    apple.remove();
    lives--;
    livesElement.textContent = lives;
    sounds.lose.currentTime = 0;
    sounds.lose.play();
    
    // Eliminar del array
    apples = apples.filter(a => a !== apple);
    
    if (lives <= 0) {
        endGame();
    }
}

function createApple() {
    if (!gameActive) return;
    
    const apple = document.createElement('div');
    apple.classList.add('apple');
    
    // Posición aleatoria en el árbol
    const treePosition = 50; // Centro del árbol
    const randomOffset = (Math.random() - 0.5) * 40; // ±20%
    apple.style.left = (treePosition + randomOffset) + '%';
    apple.style.top = '120px'; // Justo debajo del árbol
    
    // Velocidad aleatoria
    apple.speed = 2 + Math.random() * 2;
    
    gameContainer.appendChild(apple);
    apples.push(apple);
}

// Movimiento del niño
document.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        boyPosition = Math.max(10, boyPosition - 10);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        boyPosition = Math.min(90, boyPosition + 10);
    }
    
    boy.style.left = boyPosition + '%';
});

// Controles móviles
const leftButton = document.getElementById('leftButton');
const rightButton = document.getElementById('rightButton');

// Eventos para botones móviles
leftButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!gameActive) return;
    boyPosition = Math.max(10, boyPosition - 10);
    boy.style.left = boyPosition + '%';
});

rightButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!gameActive) return;
    boyPosition = Math.min(90, boyPosition + 10);
    boy.style.left = boyPosition + '%';
});

// También soportar clics para pruebas en escritorio
leftButton.addEventListener('click', () => {
    if (!gameActive) return;
    boyPosition = Math.max(10, boyPosition - 10);
    boy.style.left = boyPosition + '%';
});

rightButton.addEventListener('click', () => {
    if (!gameActive) return;
    boyPosition = Math.min(90, boyPosition + 10);
    boy.style.left = boyPosition + '%';
});

// Detectar dispositivos móviles para mostrar los controles
function isMobileDevice() {
    return (typeof window.orientation !== "undefined") || (navigator.userAgent.indexOf('IEMobile') !== -1);
}

// Mostrar controles si es un dispositivo móvil
window.addEventListener('load', () => {
    if (isMobileDevice()) {
        document.querySelector('.mobile-controls').style.display = 'flex';
    }
});

// Fin del juego
function endGame() {
    gameActive = false;
    clearInterval(appleInterval);
    clearInterval(gameInterval);
    
    sounds.background.pause();
    sounds.background.currentTime = 0;
    sounds.gameOver.play();
    
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'block';
    
    // Eliminar todas las manzanas
    apples.forEach(apple => apple.remove());
    apples = [];
}

// Reiniciar juego
function restartGame() {
    score = 0;
    lives = 3;
    boyPosition = 50;
    
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    gameOverElement.style.display = 'none';
    
    boy.style.left = '50%';
    
    // Reiniciar sonidos
    sounds.background.currentTime = 0;
    sounds.background.play();
    
    gameActive = true;
    
    // Iniciar generación de manzanas
    appleInterval = setInterval(createApple, 1500);
    
    // Bucle principal del juego
    gameInterval = setInterval(gameLoop, 20);
}