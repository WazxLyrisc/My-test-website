const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        
        // Thiết lập kích thước canvas
        function resizeCanvas() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        
        // Game state
        let gameRunning = false;
        let score = 0;
        let highScore = parseInt(localStorage.getItem('parkourHighScore')) || 0;
        let gameSpeed = 6;
        let gravity = 0.8;
        
        // Player
        const player = {
            x: 100,
            y: 0,
            width: 40,
            height: 60,
            velocityY: 0,
            jumping: false,
            color: '#3b82f6'
        };
        
        // Ground
        const ground = {
            height: 100
        };
        
        // Obstacles
        let obstacles = [];
        let obstacleTimer = 0;
        let obstacleInterval = 100;
        
        // Clouds
        let clouds = [];
        
        // Particles
        let particles = [];
        
        // Initialize clouds
        function initClouds() {
            clouds = [];
            for (let i = 0; i < 5; i++) {
                clouds.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * (canvas.height - ground.height - 100),
                    width: 80 + Math.random() * 40,
                    speed: 0.5 + Math.random() * 0.5
                });
            }
        }
        
        // Draw player
        function drawPlayer() {
            // Body
            ctx.fillStyle = player.color;
            ctx.fillRect(player.x, player.y, player.width, player.height);
            
            // Head
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(player.x + player.width/2, player.y - 15, 20, 0, Math.PI * 2);
            ctx.fill();
            
            // Eyes
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(player.x + player.width/2 - 7, player.y - 18, 3, 0, Math.PI * 2);
            ctx.arc(player.x + player.width/2 + 7, player.y - 18, 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Smile
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(player.x + player.width/2, player.y - 10, 10, 0, Math.PI);
            ctx.stroke();
            
            // Arms
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(player.x - 10, player.y + 10, 10, 30);
            ctx.fillRect(player.x + player.width, player.y + 10, 10, 30);
        }
        
        // Draw ground
        function drawGround() {
            // Grass
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(0, canvas.height - ground.height, canvas.width, ground.height);
            
            // Dirt
            ctx.fillStyle = '#92400e';
            ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
            
            // Grass details
            ctx.fillStyle = '#16a34a';
            for (let i = 0; i < canvas.width; i += 20) {
                ctx.fillRect(i, canvas.height - ground.height, 3, 10);
                ctx.fillRect(i + 10, canvas.height - ground.height, 3, 15);
            }
        }
        
        // Draw clouds
        function drawClouds() {
            clouds.forEach(cloud => {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.beginPath();
                ctx.arc(cloud.x, cloud.y, 20, 0, Math.PI * 2);
                ctx.arc(cloud.x + 25, cloud.y, 25, 0, Math.PI * 2);
                ctx.arc(cloud.x + 50, cloud.y, 20, 0, Math.PI * 2);
                ctx.fill();
                
                cloud.x -= cloud.speed;
                if (cloud.x < -100) {
                    cloud.x = canvas.width + 100;
                    cloud.y = Math.random() * (canvas.height - ground.height - 100);
                }
            });
        }
        
        // Create obstacle
        function createObstacle() {
            const types = ['box', 'spike', 'tall'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            let obstacle = {
                x: canvas.width,
                type: type,
                passed: false
            };
            
            if (type === 'box') {
                obstacle.width = 40;
                obstacle.height = 40;
                obstacle.color = '#ef4444';
            } else if (type === 'spike') {
                obstacle.width = 30;
                obstacle.height = 50;
                obstacle.color = '#dc2626';
            } else {
                obstacle.width = 35;
                obstacle.height = 80;
                obstacle.color = '#b91c1c';
            }
            
            obstacle.y = canvas.height - ground.height - obstacle.height;
            obstacles.push(obstacle);
        }
        
        // Draw obstacles
        function drawObstacles() {
            obstacles.forEach((obstacle, index) => {
                if (obstacle.type === 'spike') {
                    // Draw spike
                    ctx.fillStyle = obstacle.color;
                    ctx.beginPath();
                    ctx.moveTo(obstacle.x, obstacle.y + obstacle.height);
                    ctx.lineTo(obstacle.x + obstacle.width/2, obstacle.y);
                    ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
                    ctx.closePath();
                    ctx.fill();
                } else {
                    // Draw box
                    ctx.fillStyle = obstacle.color;
                    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
                    
                    // Add details
                    ctx.strokeStyle = '#000';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
                }
                
                obstacle.x -= gameSpeed;
                
                // Check if passed
                if (!obstacle.passed && obstacle.x + obstacle.width < player.x) {
                    obstacle.passed = true;
                    score++;
                    document.getElementById('score').textContent = score;
                    createParticles(obstacle.x + obstacle.width/2, obstacle.y);
                }
                
                // Remove if off screen
                if (obstacle.x + obstacle.width < 0) {
                    obstacles.splice(index, 1);
                }
            });
        }
        
        // Create particles
        function createParticles(x, y) {
            for (let i = 0; i < 10; i++) {
                particles.push({
                    x: x,
                    y: y,
                    vx: (Math.random() - 0.5) * 5,
                    vy: (Math.random() - 0.5) * 5,
                    life: 30,
                    color: `hsl(${Math.random() * 360}, 100%, 50%)`
                });
            }
        }
        
        // Draw particles
        function drawParticles() {
            particles.forEach((particle, index) => {
                ctx.fillStyle = particle.color;
                ctx.globalAlpha = particle.life / 30;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
                
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.life--;
                
                if (particle.life <= 0) {
                    particles.splice(index, 1);
                }
            });
        }
        
        // Update player
        function updatePlayer() {
            player.velocityY += gravity;
            player.y += player.velocityY;
            
            const groundY = canvas.height - ground.height - player.height;
            
            if (player.y >= groundY) {
                player.y = groundY;
                player.velocityY = 0;
                player.jumping = false;
            }
        }
        
        // Jump
        function jump() {
            if (!player.jumping && gameRunning) {
                player.velocityY = -15;
                player.jumping = true;
            }
        }
        
        // Check collision
        function checkCollision() {
            for (let obstacle of obstacles) {
                if (player.x < obstacle.x + obstacle.width &&
                    player.x + player.width > obstacle.x &&
                    player.y < obstacle.y + obstacle.height &&
                    player.y + player.height > obstacle.y) {
                    return true;
                }
            }
            return false;
        }
        
        // Game over
        function gameOver() {
            gameRunning = false;
            document.getElementById('finalScore').textContent = score;
            document.getElementById('gameOverScreen').style.display = 'block';
            document.getElementById('startBtn').style.display = 'none';
            document.getElementById('restartBtn').style.display = 'inline-block';
            
            if (score > highScore) {
                highScore = score;
                localStorage.setItem('parkourHighScore', highScore);
                document.getElementById('highScore').textContent = highScore;
            }
        }
        
        // Start game
        function startGame() {
            if (!gameRunning) {
                gameRunning = true;
                score = 0;
                gameSpeed = 6;
                obstacles = [];
                particles = [];
                player.y = canvas.height - ground.height - player.height;
                player.velocityY = 0;
                player.jumping = false;
                document.getElementById('score').textContent = score;
                document.getElementById('highScore').textContent = highScore;
                document.getElementById('startBtn').style.display = 'none';
                document.getElementById('gameOverScreen').style.display = 'none';
                initClouds();
                gameLoop();
            }
        }
        
        // Restart game
        function restartGame() {
            document.getElementById('restartBtn').style.display = 'none';
            document.getElementById('gameOverScreen').style.display = 'none';
            startGame();
        }
        
        // Game loop
        function gameLoop() {
            if (!gameRunning) return;
            
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw sky gradient
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(0.5, '#E0F6FF');
            gradient.addColorStop(1, '#90EE90');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw sun
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(canvas.width - 100, 80, 40, 0, Math.PI * 2);
            ctx.fill();
            
            drawClouds();
            drawGround();
            drawPlayer();
            drawObstacles();
            drawParticles();
            
            updatePlayer();
            
            // Create obstacles
            obstacleTimer++;
            if (obstacleTimer > obstacleInterval) {
                createObstacle();
                obstacleTimer = 0;
                obstacleInterval = Math.max(50, 100 - score * 2);
            }
            
            // Increase speed
            if (score > 0 && score % 10 === 0) {
                gameSpeed += 0.01;
            }
            
            // Check collision
            if (checkCollision()) {
                gameOver();
                return;
            }
            
            requestAnimationFrame(gameLoop);
        }
        
        // Controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                jump();
            }
        });
        
        canvas.addEventListener('click', jump);
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            jump();
        });
        
        // Initialize
        document.getElementById('highScore').textContent = highScore;
        initClouds();
        
        // Draw initial scene
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.5, '#E0F6FF');
        gradient.addColorStop(1, '#90EE90');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(canvas.width - 100, 80, 40, 0, Math.PI * 2);
        ctx.fill();
        
        drawClouds();
        drawGround();
        player.y = canvas.height - ground.height - player.height;
        drawPlayer();