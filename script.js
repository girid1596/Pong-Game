// Get canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_RADIUS = 8;
const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

// Game objects
const player = {
    x: 20,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    speed: 6
};

const computer = {
    x: GAME_WIDTH - 30,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    speed: 4.5
};

const ball = {
    x: GAME_WIDTH / 2,
    y: GAME_HEIGHT / 2,
    radius: BALL_RADIUS,
    dx: -5,
    dy: -5,
    speed: 5,
    maxSpeed: 8
};

// Game state
let gameRunning = false;
let playerScore = 0;
let computerScore = 0;
const keys = {};

// Input handling
document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;

    // Start/pause with spacebar
    if (e.key === ' ') {
        e.preventDefault();
        gameRunning = !gameRunning;
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Mouse movement for player paddle
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    
    // Move paddle smoothly towards mouse position
    const paddleCenter = player.y + player.height / 2;
    const distance = mouseY - paddleCenter;
    
    if (Math.abs(distance) > 5) {
        player.dy = Math.sign(distance) * player.speed;
    } else {
        player.dy = 0;
    }
});

// Update game state
function update() {
    if (!gameRunning) return;

    // Player paddle movement with arrow keys
    if (keys['arrowup'] || keys['w']) {
        player.y -= player.speed;
    }
    if (keys['arrowdown'] || keys['s']) {
        player.y += player.speed;
    }

    // Keep player paddle in bounds
    if (player.y < 0) player.y = 0;
    if (player.y + player.height > GAME_HEIGHT) {
        player.y = GAME_HEIGHT - player.height;
    }

    // Computer AI
    const computerCenter = computer.y + computer.height / 2;
    const ballCenterY = ball.y;

    if (computerCenter < ballCenterY - 35) {
        computer.y += computer.speed;
    } else if (computerCenter > ballCenterY + 35) {
        computer.y -= computer.speed;
    }

    // Keep computer paddle in bounds
    if (computer.y < 0) computer.y = 0;
    if (computer.y + computer.height > GAME_HEIGHT) {
        computer.y = GAME_HEIGHT - computer.height;
    }

    // Ball movement
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with top and bottom walls
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > GAME_HEIGHT) {
        ball.dy = -ball.dy;
        // Keep ball in bounds
        ball.y = Math.max(ball.radius, Math.min(GAME_HEIGHT - ball.radius, ball.y));
    }

    // Ball collision with player paddle
    if (
        ball.x - ball.radius < player.x + player.width &&
        ball.y > player.y &&
        ball.y < player.y + player.height
    ) {
        ball.dx = Math.abs(ball.dx); // Ensure moving right
        
        // Add spin based on where ball hits paddle
        const hitPos = (ball.y - (player.y + player.height / 2)) / (player.height / 2);
        ball.dy = hitPos * ball.speed;
        ball.dx = Math.sqrt(ball.speed * ball.speed - ball.dy * ball.dy);
        
        // Move ball outside paddle to prevent overlap
        ball.x = player.x + player.width + ball.radius;
    }

    // Ball collision with computer paddle
    if (
        ball.x + ball.radius > computer.x &&
        ball.y > computer.y &&
        ball.y < computer.y + computer.height
    ) {
        ball.dx = -Math.abs(ball.dx); // Ensure moving left
        
        // Add spin based on where ball hits paddle
        const hitPos = (ball.y - (computer.y + computer.height / 2)) / (computer.height / 2);
        ball.dy = hitPos * ball.speed;
        ball.dx = -Math.sqrt(ball.speed * ball.speed - ball.dy * ball.dy);
        
        // Move ball outside paddle to prevent overlap
        ball.x = computer.x - ball.radius;
    }

    // Scoring
    if (ball.x - ball.radius < 0) {
        computerScore++;
        resetBall();
        document.getElementById('computerScore').textContent = computerScore;
    }

    if (ball.x + ball.radius > GAME_WIDTH) {
        playerScore++;
        resetBall();
        document.getElementById('playerScore').textContent = playerScore;
    }
}

// Reset ball to center
function resetBall() {
    ball.x = GAME_WIDTH / 2;
    ball.y = GAME_HEIGHT / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() - 0.5) * ball.speed;
}

// Draw game objects
function draw() {
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw center line
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(GAME_WIDTH / 2, 0);
    ctx.lineTo(GAME_WIDTH / 2, GAME_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = '#00ff88';
    ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
    ctx.shadowBlur = 10;
    
    // Player paddle
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Computer paddle
    ctx.fillRect(computer.x, computer.y, computer.width, computer.height);

    // Draw ball
    ctx.fillStyle = '#00ff88';
    ctx.shadowColor = 'rgba(0, 255, 136, 0.8)';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Draw game status
    if (!gameRunning) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PRESS SPACE TO START', GAME_WIDTH / 2, GAME_HEIGHT / 2);
    }
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();
