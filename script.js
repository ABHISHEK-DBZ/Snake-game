document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');

    // Responsive canvas sizing
    function resizeCanvas() {
        // Get the computed style to determine actual display size
        const computedStyle = window.getComputedStyle(canvas);
        const displayWidth = parseInt(computedStyle.width);
        
        // Set canvas dimensions to match CSS dimensions
        canvas.width = displayWidth;
        canvas.height = displayWidth; // Keep it square
    }
    
    // Call resize on load and whenever window size changes
    window.addEventListener('load', resizeCanvas);
    window.addEventListener('resize', resizeCanvas);
    
    // Game settings
    const tileCount = 20; // Keep grid size consistent regardless of canvas size
    let gridSize; // Will be calculated based on canvas size
    let speed = 7;

    // Game state
    let gameRunning = false;
    let gameOver = false;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    highScoreElement.textContent = highScore;

    // Snake initial state
    let snake = [
        { x: 10, y: 10 }
    ];
    let velocityX = 0;
    let velocityY = 0;
    let nextVelocityX = 0;
    let nextVelocityY = 0;

    // Food initial position
    let food = generateFood();

    // Colors and effects
    const snakeColor = '#4CAF50';
    const snakeHeadColor = '#388E3C';
    const foodColor = '#F44336';
    const gridColor = 'rgba(100, 100, 255, 0.2)';
    
    // 3D effect settings
    const shadowColor = 'rgba(0, 255, 0, 0.7)';
    const glowIntensity = 0.7;
    const particleCount = 20;
    let particles = [];
    
    // Animation frames
    let animationFrame;
    let lastFoodPos = { x: food.x, y: food.y };
    let foodAnimationTime = 0;
    let snakeAnimations = [];

    // Game loop
    let gameInterval;

    // Event listeners
    startBtn.addEventListener('click', startGame);
    resetBtn.addEventListener('click', resetGame);
    document.addEventListener('keydown', handleKeyPress);

    // Initialize game
    drawWelcomeScreen();
    
    function drawWelcomeScreen() {
        // Clear canvas with gradient background
        const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        bgGradient.addColorStop(0, '#0f0f2d');
        bgGradient.addColorStop(1, '#1a1a40');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw animated grid
        drawGrid();
        
        // Welcome overlay with animated gradient
        const time = Date.now() / 3000;
        const overlayGradient = ctx.createRadialGradient(
            canvas.width / 2 + Math.sin(time) * 50, 
            canvas.height / 2 + Math.cos(time) * 50, 
            50,
            canvas.width / 2, 
            canvas.height / 2, 
            canvas.width * 0.7
        );
        overlayGradient.addColorStop(0, 'rgba(0, 50, 100, 0.4)');
        overlayGradient.addColorStop(0.5, 'rgba(0, 20, 60, 0.7)');
        overlayGradient.addColorStop(1, 'rgba(0, 0, 30, 0.9)');
        ctx.fillStyle = overlayGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw stars in background
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const size = Math.random() * 2 + 1;
            const brightness = Math.random() * 0.5 + 0.5;
            const twinkle = Math.sin(Date.now() / 1000 + i) * 0.5 + 0.5;
            
            ctx.fillStyle = `rgba(200, 200, 255, ${brightness * twinkle})`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Welcome text with glow effect
        ctx.textAlign = 'center';
        
        // Title with shadow and glow
        ctx.shadowColor = '#00ccff';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#ffffff';
        ctx.font = '28px Orbitron, sans-serif';
        ctx.fillText('SNAKE GAME', canvas.width / 2, canvas.height / 2 - 60);
        
        // Subtitle with animation
        const pulseScale = Math.sin(Date.now() / 500) * 0.1 + 1;
        ctx.font = `${16 * pulseScale}px Orbitron, sans-serif`;
        ctx.fillStyle = '#00ccff';
        ctx.shadowBlur = 10;
        ctx.fillText('3D EDITION', canvas.width / 2, canvas.height / 2 - 30);
        
        // Instructions
        ctx.shadowBlur = 5;
        ctx.font = '16px Orbitron, sans-serif';
        ctx.fillStyle = '#bbbbff';
        ctx.fillText('Press "Start Game" or Space to begin', canvas.width / 2, canvas.height / 2 + 20);
        
        ctx.fillStyle = '#00ffaa';
        ctx.fillText('Use arrow keys to control the snake', canvas.width / 2, canvas.height / 2 + 50);
        
        // Reset shadow
        ctx.shadowBlur = 0;
        
        // Request animation frame for continuous animation
        animationFrame = requestAnimationFrame(drawWelcomeScreen);
    }

    // Functions
    function startGame() {
        if (gameRunning) return;
        if (gameOver) resetGame();
        
        // Cancel welcome screen animation if running
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
        
        // Set initial direction to right when game starts
        nextVelocityX = 1;
        nextVelocityY = 0;
        
        // Clear any existing particles
        particles = [];
        snakeAnimations = [];
        
        // Add initial animation effect for snake head
        const headX = snake[0].x * gridSize;
        const headY = snake[0].y * gridSize;
        snakeAnimations.push({
            x: headX,
            y: headY,
            scale: 1.5,
            alpha: 1
        });
        
        gameRunning = true;
        gameOver = false;
        gameInterval = setInterval(drawGame, 1000 / speed);
        startBtn.textContent = 'Pause';
    }

    function pauseGame() {
        gameRunning = false;
        clearInterval(gameInterval);
        startBtn.textContent = 'Resume';
        
        // Draw "Paused" text
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }

    function resetGame() {
        clearInterval(gameInterval);
        snake = [{ x: 10, y: 10 }];
        velocityX = 0;
        velocityY = 0;
        nextVelocityX = 0;
        nextVelocityY = 0;
        score = 0;
        scoreElement.textContent = score;
        food = generateFood();
        gameRunning = false;
        gameOver = false;
        startBtn.textContent = 'Start Game';
        drawWelcomeScreen();
    }

    function drawGame() {
        // Update grid size based on current canvas dimensions
        gridSize = canvas.width / tileCount;
        
        if (gameOver) {
            drawGameOver();
            return;
        }

        // Clear canvas
        ctx.fillStyle = '#222';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw grid
        drawGrid();

        if (gameRunning) {
            // Update snake position
            velocityX = nextVelocityX;
            velocityY = nextVelocityY;
            
            // Move snake
            const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
            snake.unshift(head);

            // Check for collisions
            if (checkCollision()) {
                gameOver = true;
                gameRunning = false;
                clearInterval(gameInterval);
                startBtn.textContent = 'Start Game';
                
                // Update high score
                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('snakeHighScore', highScore);
                    highScoreElement.textContent = highScore;
                }
                
                drawGameOver();
                return;
            }

            // Check if snake eats food
            if (head.x === food.x && head.y === food.y) {
                // Increase score
                score++;
                scoreElement.textContent = score;
                
                // Generate new food
                food = generateFood();
                
                // Increase speed slightly every 5 points
                if (score % 5 === 0 && speed < 15) {
                    speed += 1;
                    clearInterval(gameInterval);
                    gameInterval = setInterval(drawGame, 1000 / speed);
                }
            } else {
                // Remove tail if no food was eaten
                snake.pop();
            }
        }

        // Draw food with 3D effect and animation
        foodAnimationTime += 0.05;
        const foodPulse = Math.sin(foodAnimationTime) * 0.2 + 0.8;
        const foodX = (food.x * gridSize) + (gridSize / 2);
        const foodY = (food.y * gridSize) + (gridSize / 2);
        const foodSize = (gridSize / 2 - 2) * foodPulse;
        
        // Glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(255, 0, 0, 0.7)';
        
        // 3D effect with gradient
        const foodGradient = ctx.createRadialGradient(
            foodX - 3, foodY - 3, 1,
            foodX, foodY, foodSize
        );
        foodGradient.addColorStop(0, '#ff5252');
        foodGradient.addColorStop(0.8, foodColor);
        foodGradient.addColorStop(1, '#b71c1c');
        
        ctx.fillStyle = foodGradient;
        ctx.beginPath();
        ctx.arc(foodX, foodY, foodSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Reset shadow for other elements
        ctx.shadowBlur = 0;
        
        // Add floating particles around food
        if (Math.random() < 0.1 && particles.length < particleCount) {
            const angle = Math.random() * Math.PI * 2;
            const distance = gridSize * 0.8;
            particles.push({
                x: foodX + Math.cos(angle) * distance,
                y: foodY + Math.sin(angle) * distance,
                size: Math.random() * 3 + 1,
                speedX: Math.random() * 0.5 - 0.25,
                speedY: Math.random() * 0.5 - 0.25,
                alpha: 1,
                color: `hsl(${Math.floor(Math.random() * 30) + 350}, 100%, 50%)`
            });
        }
        
        // Update and draw particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.alpha -= 0.01;
            
            if (p.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }
            
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.globalAlpha = 1;

        // Draw snake with 3D effect
        snake.forEach((segment, index) => {
            const segX = segment.x * gridSize;
            const segY = segment.y * gridSize;
            const segSize = gridSize - 2;
            
            // Add segment to animation queue if it's new
            if (index === 0 && snakeAnimations.findIndex(a => a.x === segX && a.y === segY) === -1) {
                snakeAnimations.push({
                    x: segX,
                    y: segY,
                    scale: 1.5,
                    alpha: 1
                });
            }
            
            // 3D effect with shadow and gradient
            ctx.shadowBlur = index === 0 ? 15 : 10;
            ctx.shadowColor = shadowColor;
            
            const gradient = ctx.createLinearGradient(
                segX, segY,
                segX + segSize, segY + segSize
            );
            
            if (index === 0) {
                // Head with more detailed gradient
                gradient.addColorStop(0, '#43A047');
                gradient.addColorStop(0.5, snakeHeadColor);
                gradient.addColorStop(1, '#2E7D32');
                
                // Draw eyes
                ctx.fillStyle = gradient;
                ctx.fillRect(segX + 1, segY + 1, segSize, segSize);
                
                // Determine eye position based on direction
                const eyeSize = gridSize / 5;
                const eyeOffset = gridSize / 3;
                let eyeX1, eyeY1, eyeX2, eyeY2;
                
                if (velocityX === 1) { // Right
                    eyeX1 = eyeX2 = segX + segSize - eyeOffset;
                    eyeY1 = segY + eyeOffset;
                    eyeY2 = segY + segSize - eyeOffset;
                } else if (velocityX === -1) { // Left
                    eyeX1 = eyeX2 = segX + eyeOffset;
                    eyeY1 = segY + eyeOffset;
                    eyeY2 = segY + segSize - eyeOffset;
                } else if (velocityY === 1) { // Down
                    eyeX1 = segX + eyeOffset;
                    eyeX2 = segX + segSize - eyeOffset;
                    eyeY1 = eyeY2 = segY + segSize - eyeOffset;
                } else { // Up or default
                    eyeX1 = segX + eyeOffset;
                    eyeX2 = segX + segSize - eyeOffset;
                    eyeY1 = eyeY2 = segY + eyeOffset;
                }
                
                // Draw eyes
                ctx.shadowBlur = 0;
                ctx.fillStyle = 'white';
                ctx.beginPath();
                ctx.arc(eyeX1, eyeY1, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeX2, eyeY2, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw pupils
                ctx.fillStyle = 'black';
                ctx.beginPath();
                ctx.arc(eyeX1, eyeY1, eyeSize / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(eyeX2, eyeY2, eyeSize / 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Body segments with gradient based on position
                const hue = 120 - (index * 2) % 40; // Vary the green hue slightly
                gradient.addColorStop(0, `hsl(${hue}, 70%, 45%)`);
                gradient.addColorStop(1, `hsl(${hue}, 70%, 35%)`);
                
                ctx.fillStyle = gradient;
                
                // Slightly rounded corners for body segments
                const radius = 3;
                ctx.beginPath();
                ctx.moveTo(segX + 1 + radius, segY + 1);
                ctx.lineTo(segX + 1 + segSize - radius, segY + 1);
                ctx.quadraticCurveTo(segX + 1 + segSize, segY + 1, segX + 1 + segSize, segY + 1 + radius);
                ctx.lineTo(segX + 1 + segSize, segY + 1 + segSize - radius);
                ctx.quadraticCurveTo(segX + 1 + segSize, segY + 1 + segSize, segX + 1 + segSize - radius, segY + 1 + segSize);
                ctx.lineTo(segX + 1 + radius, segY + 1 + segSize);
                ctx.quadraticCurveTo(segX + 1, segY + 1 + segSize, segX + 1, segY + 1 + segSize - radius);
                ctx.lineTo(segX + 1, segY + 1 + radius);
                ctx.quadraticCurveTo(segX + 1, segY + 1, segX + 1 + radius, segY + 1);
                ctx.closePath();
                ctx.fill();
            }
            
            // Reset shadow
            ctx.shadowBlur = 0;
        });
        
        // Process snake animations
        for (let i = snakeAnimations.length - 1; i >= 0; i--) {
            const anim = snakeAnimations[i];
            anim.scale -= 0.05;
            
            if (anim.scale <= 1) {
                snakeAnimations.splice(i, 1);
                continue;
            }
            
            ctx.globalAlpha = anim.alpha * 0.5;
            ctx.fillStyle = 'rgba(76, 175, 80, 0.3)';
            const size = gridSize * anim.scale;
            const offset = (size - gridSize) / 2;
            ctx.fillRect(anim.x - offset, anim.y - offset, size, size);
        }
        
        ctx.globalAlpha = 1;
    }

    function drawGrid() {
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 0.5;
        
        // Draw vertical lines with subtle glow
        for (let i = 0; i <= tileCount; i++) {
            const x = i * gridSize;
            
            // Add subtle pulsing effect to grid lines
            const pulseIntensity = Math.sin(Date.now() / 2000 + i * 0.1) * 0.5 + 0.5;
            ctx.globalAlpha = 0.1 + pulseIntensity * 0.1;
            
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // Draw horizontal lines with subtle glow
        for (let i = 0; i <= tileCount; i++) {
            const y = i * gridSize;
            
            // Add subtle pulsing effect to grid lines
            const pulseIntensity = Math.sin(Date.now() / 2000 + i * 0.1) * 0.5 + 0.5;
            ctx.globalAlpha = 0.1 + pulseIntensity * 0.1;
            
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
        
        // Reset alpha
        ctx.globalAlpha = 1;
    }

    function drawGameOver() {
        // Cancel any existing animation frame
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
        
        // Create animated gradient overlay
        const time = Date.now() / 2000;
        const overlayGradient = ctx.createRadialGradient(
            canvas.width / 2, canvas.height / 2, 50,
            canvas.width / 2, canvas.height / 2, canvas.width
        );
        overlayGradient.addColorStop(0, `rgba(${Math.sin(time) * 20 + 50}, 0, 0, 0.8)`);
        overlayGradient.addColorStop(1, 'rgba(0, 0, 0, 0.9)');
        ctx.fillStyle = overlayGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Game Over text with glow effect
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ff3333';
        ctx.font = '36px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 40);
        
        // Score text with animation
        const pulseScale = Math.sin(Date.now() / 300) * 0.1 + 1;
        ctx.font = `${24 * pulseScale}px Orbitron, sans-serif`;
        ctx.shadowColor = '#00ccff';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#00ffaa';
        ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
        
        // High score with glow
        if (score >= highScore) {
            ctx.shadowColor = '#ffff00';
            ctx.fillStyle = '#ffff00';
            ctx.font = '20px Orbitron, sans-serif';
            ctx.fillText('NEW HIGH SCORE!', canvas.width / 2, canvas.height / 2 + 50);
        }
        
        // Instruction text
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#ffffff';
        ctx.fillStyle = '#bbbbff';
        ctx.font = '16px Orbitron, sans-serif';
        ctx.fillText('Press "Reset Game" to play again', canvas.width / 2, canvas.height / 2 + 80);
        
        // Reset shadow
        ctx.shadowBlur = 0;
        
        // Create explosion particles at snake head position
        if (snake.length > 0 && particles.length === 0) {
            const headX = (snake[0].x * gridSize) + (gridSize / 2);
            const headY = (snake[0].y * gridSize) + (gridSize / 2);
            
            for (let i = 0; i < 30; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 3 + 1;
                const size = Math.random() * 4 + 2;
                const life = Math.random() * 0.5 + 0.5;
                
                particles.push({
                    x: headX,
                    y: headY,
                    size: size,
                    speedX: Math.cos(angle) * speed,
                    speedY: Math.sin(angle) * speed,
                    alpha: 1,
                    life: life,
                    color: i % 2 === 0 ? '#ff3333' : '#4CAF50'
                });
            }
        }
        
        // Update and draw explosion particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.speedX *= 0.98;
            p.speedY *= 0.98;
            p.alpha -= 0.01 / p.life;
            
            if (p.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }
            
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.globalAlpha = 1;
        
        // Continue animation
        if (particles.length > 0) {
            animationFrame = requestAnimationFrame(drawGameOver);
        }
    }

    function generateFood() {
        let newFood;
        let foodOnSnake;
        
        // Keep generating until food is not on snake
        do {
            foodOnSnake = false;
            newFood = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
            
            // Check if food is on snake
            for (let segment of snake) {
                if (segment.x === newFood.x && segment.y === newFood.y) {
                    foodOnSnake = true;
                    break;
                }
            }
        } while (foodOnSnake);
        
        return newFood;
    }

    function checkCollision() {
        const head = snake[0];
        
        // Only check for collisions if the snake is actually moving
        if (velocityX === 0 && velocityY === 0) {
            return false;
        }
        
        // Check wall collision
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            return true;
        }
        
        // Check self collision (start from index 1 to skip the head)
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                return true;
            }
        }
        
        return false;
    }

    function handleKeyPress(event) {
        // Prevent arrow keys from scrolling the page
        if ([37, 38, 39, 40, 32].includes(event.keyCode)) {
            event.preventDefault();
        }
        
        // Space bar to start/pause game
        if (event.keyCode === 32) {
            if (gameRunning) {
                pauseGame();
            } else {
                startGame();
            }
            return;
        }
        
        // Only change direction if game is running
        if (!gameRunning) return;
        
        // Prevent 180-degree turns
        switch (event.keyCode) {
            // Left arrow
            case 37:
                if (velocityX !== 1) {
                    nextVelocityX = -1;
                    nextVelocityY = 0;
                }
                break;
            // Up arrow
            case 38:
                if (velocityY !== 1) {
                    nextVelocityX = 0;
                    nextVelocityY = -1;
                }
                break;
            // Right arrow
            case 39:
                if (velocityX !== -1) {
                    nextVelocityX = 1;
                    nextVelocityY = 0;
                }
                break;
            // Down arrow
            case 40:
                if (velocityY !== -1) {
                    nextVelocityX = 0;
                    nextVelocityY = 1;
                }
                break;
        }
    }
});