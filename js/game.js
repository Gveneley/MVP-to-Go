/* ============================================
   CHRONO SURVIVOR - Главный файл (ОБНОВЛЁННЫЙ)
   ============================================ */

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.state = 'menu';
        this.gameTime = 0;
        this.lastTimestamp = 0;

        this.player = null;
        this.enemies = [];
        this.weapons = [];
        this.experienceGems = [];
        this.goldCoins = [];

        // Система частиц
        this.particles = new ParticleSystem();

        this.spawnTimer = 0;
        this.spawnInterval = 1.0;

        this.totalGold = this.loadTotalGold();

        this.init();
    }

    init() {
        // Генерируем встроенные спрайты
        Assets.generateBuiltInSprites();

        Input.init();
        UI.init();
        this.setupEventListeners();
        this.updateMenuGold();

        requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
    }

    setupEventListeners() {
        UI.elements.btnPlay.addEventListener('click', () => this.startGame());
        UI.elements.btnPause.addEventListener('click', () => this.pauseGame());
        UI.elements.btnResume.addEventListener('click', () => this.resumeGame());
        UI.elements.btnQuit.addEventListener('click', () => this.quitToMenu());
        UI.elements.btnRestart.addEventListener('click', () => this.startGame());
        UI.elements.btnMenu.addEventListener('click', () => this.quitToMenu());

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Escape') {
                if (this.state === 'playing') this.pauseGame();
                else if (this.state === 'paused') this.resumeGame();
            }
        });
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    startGame() {
        this.state = 'playing';
        this.gameTime = 0;

        this.player = new Player(this.canvas.width / 2, this.canvas.height / 2);

        // Стартовое оружие
        const blade = new TemporalBlade(this.player);
        blade.id = 'temporal_blade';
        this.weapons = [blade];

        this.enemies = [];
        this.experienceGems = [];
        this.goldCoins = [];
        this.particles = new ParticleSystem();

        this.spawnTimer = 0;

        UI.showScreen('gameScreen');
    }

    pauseGame() {
        if (this.state === 'playing') {
            this.state = 'paused';
            UI.showScreen('pauseScreen');
        }
    }

    resumeGame() {
        if (this.state === 'paused') {
            this.state = 'playing';
            UI.elements.pauseScreen.classList.remove('active');
        }
    }

    quitToMenu() {
        this.state = 'menu';
        UI.showScreen('mainMenu');
        this.updateMenuGold();
    }

    gameOver() {
        this.state = 'dead';
        this.totalGold += this.player.gold;
        this.saveTotalGold();

        UI.updateDeathScreen(this.gameTime, this.player.kills, this.player.gold);
        UI.showScreen('deathScreen');
    }

    gameLoop(timestamp) {
        const deltaTime = timestamp - this.lastTimestamp;
        this.lastTimestamp = timestamp;

        if (this.state === 'playing') {
            this.update(deltaTime);
        }

        this.render();

        requestAnimationFrame((ts) => this.gameLoop(ts));
    }

    update(deltaTime) {
        const dt = Math.min(deltaTime, 100);
        const dtSeconds = dt / 1000;

        this.gameTime += dtSeconds;

        // Игрок
        this.player.update(dt, this.canvas.width, this.canvas.height);

        if (!this.player.isAlive) {
            this.gameOver();
            return;
        }

        // Спавн врагов
        this.spawnTimer += dtSeconds;
        const wave = EnemySpawner.getCurrentWave(this.gameTime);
        const adjustedInterval = this.spawnInterval / wave.rate;

        while (this.spawnTimer >= adjustedInterval && this.enemies.length < wave.max) {
            this.spawnTimer -= adjustedInterval;
            this.spawnEnemy();
        }

        // Враги
        this.enemies.forEach(enemy => {
            enemy.update(dt, this.player.x, this.player.y);

            if (enemy.isAlive && Utils.circleCollision(
                this.player.x, this.player.y, this.player.radius,
                enemy.x, enemy.y, enemy.radius
            )) {
                this.player.takeDamage(enemy.damage);
            }
        });

        // Оружие
        this.weapons.forEach(weapon => {
            weapon.update(dt, this.enemies);

            weapon.projectiles.forEach(projectile => {
                this.enemies.forEach((enemy, index) => {
                    if (projectile.checkHit(enemy, index)) {
                        if (!enemy.isAlive) {
                            this.particles.emitEnemyDeath(enemy.x, enemy.y, enemy.color);
                        }
                    }
                });
            });
        });

        // Смерть врагов
        this.enemies.forEach(enemy => {
            if (!enemy.isAlive && !enemy.processed) {
                enemy.processed = true;
                this.player.kills++;
                this.experienceGems.push(new ExperienceGem(enemy.x, enemy.y, enemy.xpValue));
                if (Math.random() < 0.3) {
                    this.goldCoins.push(new GoldCoin(enemy.x, enemy.y, enemy.goldValue));
                }
            }
        });

        this.enemies = this.enemies.filter(e => e.isAlive);

        // XP
        this.experienceGems.forEach(gem => {
            const xpGained = gem.update(dt, this.player);
            if (xpGained > 0) {
                this.particles.emitXPCollect(gem.x, gem.y);
                const leveledUp = this.player.addXP(xpGained);
                if (leveledUp) {
                    LevelUpManager.show(this);
                }
            }
        });
        this.experienceGems = this.experienceGems.filter(g => g.isAlive);

        // Золото
        this.goldCoins.forEach(coin => {
            const goldGained = coin.update(dt, this.player);
            if (goldGained > 0) {
                this.player.gold += goldGained;
            }
        });
        this.goldCoins = this.goldCoins.filter(c => c.isAlive);

        // Частицы
        this.particles.update(dt);

        // HUD
        UI.updateHUD(this.player, this.gameTime);
    }

    spawnEnemy() {
        const enemy = EnemySpawner.spawnEnemy(
            this.gameTime,
            this.canvas.width,
            this.canvas.height,
            this.player.x,
            this.player.y
        );
        this.enemies.push(enemy);
    }

    render() {
        this.ctx.fillStyle = '#0a0a0f';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.state === 'menu') return;

        this.renderBackground();

        // Оружие (нижний слой)
        this.weapons.forEach(weapon => {
            if (weapon instanceof TimeField) {
                weapon.render(this.ctx);
            }
        });

        this.experienceGems.forEach(gem => gem.render(this.ctx));
        this.goldCoins.forEach(coin => coin.render(this.ctx));
        this.enemies.forEach(enemy => enemy.render(this.ctx));

        if (this.player) {
            this.player.render(this.ctx);
        }

        // Оружие (верхний слой)
        this.weapons.forEach(weapon => {
            if (!(weapon instanceof TimeField)) {
                weapon.render(this.ctx);
            }
        });

        // Частицы
        this.particles.render(this.ctx);

        // UI эффекты
        UI.renderCanvasUI(this.ctx, this);
    }

    renderBackground() {
        const gridSize = 50;
        const offsetX = (this.player?.x || 0) % gridSize;
        const offsetY = (this.player?.y || 0) % gridSize;

        this.ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
        this.ctx.lineWidth = 1;

        for (let x = -offsetX; x < this.canvas.width + gridSize; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = -offsetY; y < this.canvas.height + gridSize; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    loadTotalGold() {
        return parseInt(localStorage.getItem('chronoSurvivor_gold') || '0');
    }

    saveTotalGold() {
        localStorage.setItem('chronoSurvivor_gold', this.totalGold.toString());
    }

    updateMenuGold() {
        UI.elements.totalGold.textContent = this.totalGold;
    }
}

window.addEventListener('load', () => {
    window.game = new Game();
});