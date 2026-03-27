const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// DOM Elements
const startMenu = document.getElementById('start-menu');
const gameOverMenu = document.getElementById('game-over-menu');
const hud = document.getElementById('hud');
const startBtn = document.getElementById('start-button');
const restartBtn = document.getElementById('restart-button');
const playerNameInput = document.getElementById('player-name');

const scoreEl = document.getElementById('score');
const roundEl = document.getElementById('round');
const livesEl = document.getElementById('lives');
const finalScoreEl = document.getElementById('final-score');
const finalRoundEl = document.getElementById('final-round');
const shareLinkContainer = document.getElementById('share-link-container');
const shareLinkInput = document.getElementById('share-link');
const copyBtn = document.getElementById('copy-btn');
const leaderboardList = document.getElementById('leaderboard-list');

// Mobile Controls
const mobileControls = document.getElementById('mobile-controls');
const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnShoot = document.getElementById('btn-shoot');

// Game State
let animationId;
let isPlaying = false;
let score = 0;
let lives = 3;
let currentRound = 1;
let frames = 0;
let bubbleSpawnRate = 120; // Frames between spawns
let playerName = 'Anonymous';

// Colors (matching styles)
const colors = {
    pythonGreen: '#50fa7b',
    pythonBlue: '#3776ab',
    pythonYellow: '#ffd43b',
    dangerRed: '#ff5555',
    laserPurple: '#bd93f9',
    bg: '#0a0c10'
};

// Word Lists
const words = {
    round1: {
        python: ['print', 'def', 'if', 'else', 'for', 'while', 'True', 'False', 'None'],
        nonPython: ['hello', 'santosh', 'santoshtvk', 'world', 'apple', 'pynfinity', 'cat']
    },
    round2: {
        python: ['os', 'sys', 'json', 're', 'math', 'random', 'time', 'datetime'],
        nonPython: ['let', 'const', 'var', 'function', 'public', 'class', 'void']
    },
    round3: {
        python: ['__init__', 'lambda', '@classmethod', 'yield', 'async', 'await', 'try', 'except'],
        nonPython: ['console.log', '#include', 'System.out.println', 'printf', 'document.getElementById']
    }
};

// Controls
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false,
    Space: false
};

window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && isPlaying) {
        quitGame();
        return;
    }
    if (keys.hasOwnProperty(e.code) || keys.hasOwnProperty(e.key)) {
        let key = e.key === ' ' ? 'Space' : e.key;
        if(key === 'Space') e.preventDefault();
        keys[key] = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.code) || keys.hasOwnProperty(e.key)) {
        let key = e.key === ' ' ? 'Space' : e.key;
        keys[key] = false;
        if(key === 'Space') player.canShoot = true; // Prevent holding spacebar
    }
});

// Touch control bindings
const attachTouch = (btn, keyName) => {
    if(!btn) return;
    const press = (e) => { e.preventDefault(); keys[keyName] = true; if(keyName === 'Space') player.canShoot = true; };
    const release = (e) => { e.preventDefault(); keys[keyName] = false; };
    btn.addEventListener('touchstart', press, {passive: false});
    btn.addEventListener('touchend', release, {passive: false});
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
};
attachTouch(btnUp, 'ArrowUp');
attachTouch(btnDown, 'ArrowDown');
attachTouch(btnLeft, 'ArrowLeft');
attachTouch(btnRight, 'ArrowRight');
attachTouch(btnShoot, 'Space');

// Entities
const player = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    width: 30,
    height: 30,
    speed: 5,
    canShoot: true,
    draw() {
        // Draw a simple snake head
        ctx.fillStyle = colors.pythonGreen;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x - 5, this.y - 5, 3, 0, Math.PI * 2);
        ctx.arc(this.x + 5, this.y - 5, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Tongue
        ctx.strokeStyle = colors.dangerRed;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - 15);
        ctx.lineTo(this.x, this.y - 25);
        ctx.lineTo(this.x - 3, this.y - 30);
        ctx.stroke();
    },
    update() {
        if (keys.ArrowLeft && this.x - this.width/2 > 0) this.x -= this.speed;
        if (keys.ArrowRight && this.x + this.width/2 < canvas.width) this.x += this.speed;
        if (keys.ArrowUp && this.y - this.height/2 > 0) this.y -= this.speed;
        if (keys.ArrowDown && this.y + this.height/2 < canvas.height) this.y += this.speed;
        
        if (keys.Space && this.canShoot) {
            shootLaser();
            this.canShoot = false;
        }
    }
};

const lasers = [];
function shootLaser() {
    lasers.push({
        x: player.x,
        y: player.y - 20,
        radius: 4,
        speed: 10,
        color: colors.laserPurple,
        markedForDeletion: false
    });
}

const bubbles = [];
class Bubble {
    constructor() {
        this.radius = 35 + Math.random() * 20;
        this.x = Math.random() * (canvas.width - this.radius * 2) + this.radius;
        this.y = -this.radius;
        
        // Determine type based on round
        const rData = words['round' + currentRound];
        this.isPython = Math.random() > 0.5;
        
        const list = this.isPython ? rData.python : rData.nonPython;
        this.text = list[Math.floor(Math.random() * list.length)];
        
        // Speed based on round
        this.speed = (currentRound * 1) + (Math.random() * 1.5);
        
        this.markedForDeletion = false;
    }
    
    update() {
        this.y += this.speed;
        if (this.y > canvas.height + this.radius) {
            this.markedForDeletion = true;
        }
    }
    
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Gradient
        let gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
        if (this.isPython) {
            gradient.addColorStop(0, 'rgba(55, 118, 171, 0.2)'); // python blueish
            gradient.addColorStop(1, 'rgba(55, 118, 171, 0.8)');
            ctx.strokeStyle = colors.pythonBlue;
        } else {
            gradient.addColorStop(0, 'rgba(255, 85, 85, 0.2)'); // redish
            gradient.addColorStop(1, 'rgba(255, 85, 85, 0.8)');
            ctx.strokeStyle = colors.dangerRed;
        }
        
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Text
        ctx.fillStyle = '#fff';
        ctx.font = '12px "Roboto", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Adjust font size if text is too long
        if(this.text.length > 8) {
             ctx.font = '10px "Roboto", sans-serif';
        }
        ctx.fillText(this.text, this.x, this.y);
    }
}

// Particle system for explosions
const particles = [];
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.radius = Math.random() * 3 + 1;
        this.color = color;
        this.speedX = Math.random() * 6 - 3;
        this.speedY = Math.random() * 6 - 3;
        this.life = 1.0;
        this.markedForDeletion = false;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= 0.05;
        if (this.life <= 0) this.markedForDeletion = true;
    }
    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

function spawnExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// Collision Detection
function checkCollisions() {
    // Player vs Bubbles
    bubbles.forEach(bubble => {
        let dx = player.x - bubble.x;
        let dy = player.y - bubble.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.width/2 + bubble.radius) {
            bubble.markedForDeletion = true;
            if (bubble.isPython) {
                // Collect Python keyword
                score += 10;
                spawnExplosion(bubble.x, bubble.y, colors.pythonYellow);
                updateScore();
            } else {
                // Hit by non-python
                lives -= 1;
                spawnExplosion(player.x, player.y, colors.dangerRed);
                updateScore();
                if (lives <= 0) {
                    gameOver();
                }
            }
        }
    });
    
    // Lasers vs Bubbles
    lasers.forEach(laser => {
        bubbles.forEach(bubble => {
            let dx = laser.x - bubble.x;
            let dy = laser.y - bubble.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < laser.radius + bubble.radius) {
                laser.markedForDeletion = true;
                bubble.markedForDeletion = true;
                
                if (bubble.isPython) {
                    // Oops, shot a good one. Lose points.
                    score = Math.max(0, score - 5);
                    spawnExplosion(bubble.x, bubble.y, '#555');
                    updateScore();
                } else {
                    // Good job, destroyed a bad one
                    score += 5;
                    spawnExplosion(bubble.x, bubble.y, colors.pythonBlue);
                    updateScore();
                }
            }
        });
    });
}

function updateScore() {
    scoreEl.innerText = score;
    livesEl.innerText = lives;
    
    // Check round progression
    if (score > 150 && currentRound === 1) {
        currentRound = 2;
        roundEl.innerText = currentRound;
        bubbleSpawnRate = 90;
    } else if (score > 400 && currentRound === 2) {
        currentRound = 3;
        roundEl.innerText = currentRound;
        bubbleSpawnRate = 60;
    }
}

function gameLoop() {
    if (!isPlaying) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background effect (simple stars)
    ctx.fillStyle = '#ffffff';
    if(frames % 10 === 0) {
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1);
    }
    
    // Spawn Bubbles
    if (frames % bubbleSpawnRate === 0) {
        bubbles.push(new Bubble());
    }
    
    // Update & Draw Entities
    player.update();
    player.draw();
    
    for (let i = lasers.length - 1; i >= 0; i--) {
        lasers[i].y -= lasers[i].speed;
        if (lasers[i].y < 0) lasers[i].markedForDeletion = true;
        
        ctx.fillStyle = lasers[i].color;
        ctx.beginPath();
        ctx.arc(lasers[i].x, lasers[i].y, lasers[i].radius, 0, Math.PI * 2);
        ctx.fill();
        
        if (lasers[i].markedForDeletion) lasers.splice(i, 1);
    }
    
    for (let i = bubbles.length - 1; i >= 0; i--) {
        bubbles[i].update();
        bubbles[i].draw();
        if (bubbles[i].markedForDeletion) bubbles.splice(i, 1);
    }
    
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].markedForDeletion) particles.splice(i, 1);
    }
    
    checkCollisions();
    
    frames++;
    animationId = requestAnimationFrame(gameLoop);
}

function resetGame() {
    score = 0;
    lives = 3;
    currentRound = 1;
    frames = 0;
    bubbleSpawnRate = 120;
    bubbles.length = 0;
    lasers.length = 0;
    particles.length = 0;
    player.x = canvas.width / 2;
    player.y = canvas.height - 50;
    updateScore();
    roundEl.innerText = currentRound;
}

function startGame() {
    const inputName = playerNameInput.value.trim();
    if (inputName) playerName = inputName;
    
    startMenu.classList.add('hidden');
    gameOverMenu.classList.add('hidden');
    hud.classList.remove('hidden');
    mobileControls.classList.remove('hidden'); // Show controls if css allows
    
    resetGame();
    isPlaying = true;
    gameLoop();
}

function quitGame() {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    
    hud.classList.add('hidden');
    mobileControls.classList.add('hidden');
    startMenu.classList.remove('hidden');
}

async function gameOver() {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    
    hud.classList.add('hidden');
    mobileControls.classList.add('hidden');
    gameOverMenu.classList.remove('hidden');
    finalScoreEl.innerText = score;
    finalRoundEl.innerText = currentRound;
    
    // Save Score
    try {
        const response = await fetch('/api/score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                player_name: playerName,
                score: score,
                round_reached: currentRound
            })
        });
        const data = await response.json();
        
        if (data.success) {
            shareLinkContainer.classList.remove('hidden');
            const shareUrl = window.location.origin + '/share/' + data.share_id;
            shareLinkInput.value = shareUrl;
        }
    } catch (e) {
        console.error("Failed to save score", e);
    }
    
    loadLeaderboard();
}

async function loadLeaderboard() {
    try {
        const response = await fetch('/api/leaderboard');
        const data = await response.json();
        leaderboardList.innerHTML = '';
        data.forEach((entry, idx) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${idx + 1}. ${entry.player_name}</span> <span>${entry.score} pts (R${entry.round_reached})</span>`;
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            leaderboardList.appendChild(li);
        });
    } catch (e) {
        console.error("Failed to load leaderboard", e);
    }
}

// Event Listeners
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

copyBtn.addEventListener('click', () => {
    shareLinkInput.select();
    document.execCommand('copy');
    copyBtn.innerText = 'Copied!';
    setTimeout(() => { copyBtn.innerText = 'Copy'; }, 2000);
});

// Load leaderboard on startup
loadLeaderboard();
