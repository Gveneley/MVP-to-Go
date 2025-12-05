/* ============================================
   CHRONO SURVIVOR - Система ассетов
   ============================================ */

const Assets = {
    images: {},
    loaded: false,
    totalAssets: 0,
    loadedAssets: 0,

    // Спрайты (можно заменить на свои пути)
    manifest: {
        // Игрок
        player_idle: 'assets/sprites/player/idle.png',
        player_run: 'assets/sprites/player/run.png',
        
        // Враги
        enemy_shadow: 'assets/sprites/enemies/shadow.png',
        enemy_anomaly: 'assets/sprites/enemies/anomaly.png',
        enemy_ghost: 'assets/sprites/enemies/ghost.png',
        enemy_golem: 'assets/sprites/enemies/golem.png',
        
        // Эффекты
        xp_gem: 'assets/sprites/items/xp_gem.png',
        gold_coin: 'assets/sprites/items/gold_coin.png',
        
        // Оружие
        projectile: 'assets/sprites/weapons/projectile.png',
        slash: 'assets/sprites/weapons/slash.png'
    },

    /**
     * Создание встроенных спрайтов (fallback)
     * Работает без внешних файлов!
     */
    generateBuiltInSprites() {
        // Создаём канвасы для каждого спрайта
        this.images = {
            player: this.createPlayerSprite(),
            enemy_shadow: this.createEnemySprite('#374151', '#1f2937', 30),
            enemy_anomaly: this.createEnemySprite('#7c3aed', '#5b21b6', 40),
            enemy_ghost: this.createEnemySprite('#06b6d4', '#0891b2', 50),
            enemy_golem: this.createEnemySprite('#dc2626', '#991b1b', 70),
            xp_gem: this.createGemSprite(),
            gold_coin: this.createCoinSprite(),
            projectile: this.createProjectileSprite()
        };

        // Создаём анимации
        this.animations = {
            player_idle: this.createPlayerAnimation('idle'),
            player_run: this.createPlayerAnimation('run'),
            enemy_walk: this.createEnemyAnimation()
        };

        this.loaded = true;
    },

    /**
     * Создание спрайта игрока
     */
    createPlayerSprite() {
        const canvas = document.createElement('canvas');
        const size = 64;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Тело
        ctx.fillStyle = '#8b5cf6';
        ctx.beginPath();
        ctx.arc(size/2, size/2, size/3, 0, Math.PI * 2);
        ctx.fill();

        // Обводка
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Глаза
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(size/2 - 8, size/2 - 5, 6, 0, Math.PI * 2);
        ctx.arc(size/2 + 8, size/2 - 5, 6, 0, Math.PI * 2);
        ctx.fill();

        // Зрачки
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(size/2 - 6, size/2 - 5, 3, 0, Math.PI * 2);
        ctx.arc(size/2 + 10, size/2 - 5, 3, 0, Math.PI * 2);
        ctx.fill();

        // Символ времени на лбу
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('⏳', size/2, size/2 - 15);

        return canvas;
    },

    /**
     * Создание анимации игрока (спрайт-лист)
     */
    createPlayerAnimation(type) {
        const frameCount = 4;
        const frameSize = 64;
        const canvas = document.createElement('canvas');
        canvas.width = frameSize * frameCount;
        canvas.height = frameSize;
        const ctx = canvas.getContext('2d');

        for (let i = 0; i < frameCount; i++) {
            const x = i * frameSize + frameSize / 2;
            const y = frameSize / 2;
            const bounce = type === 'run' ? Math.sin(i * Math.PI / 2) * 4 : Math.sin(i * Math.PI / 2) * 2;

            // Тень
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.ellipse(x, y + 25, 15, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            // Тело
            ctx.fillStyle = '#8b5cf6';
            ctx.beginPath();
            ctx.arc(x, y - bounce, 20, 0, Math.PI * 2);
            ctx.fill();

            // Свечение
            ctx.strokeStyle = '#c4b5fd';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Плащ/хвост (для run анимации)
            if (type === 'run') {
                ctx.fillStyle = '#6d28d9';
                ctx.beginPath();
                ctx.moveTo(x - 10, y - bounce);
                ctx.quadraticCurveTo(x - 25 - i * 3, y + 5, x - 15, y + 20);
                ctx.quadraticCurveTo(x - 5, y + 10, x + 5, y + 20);
                ctx.quadraticCurveTo(x + 15, y + 5, x + 10, y - bounce);
                ctx.fill();
            }

            // Глаза
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(x - 7, y - 5 - bounce, 5, 0, Math.PI * 2);
            ctx.arc(x + 7, y - 5 - bounce, 5, 0, Math.PI * 2);
            ctx.fill();

            // Зрачки
            ctx.fillStyle = '#1e1b4b';
            ctx.beginPath();
            ctx.arc(x - 5, y - 5 - bounce, 2.5, 0, Math.PI * 2);
            ctx.arc(x + 9, y - 5 - bounce, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }

        return {
            image: canvas,
            frameCount: frameCount,
            frameWidth: frameSize,
            frameHeight: frameSize,
            frameDuration: type === 'run' ? 0.1 : 0.2
        };
    },

    /**
     * Создание спрайта врага
     */
    createEnemySprite(color, darkColor, size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const centerX = size / 2;
        const centerY = size / 2;
        const radius = size / 2 - 4;

        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + radius * 0.8, radius * 0.7, radius * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Тело (капля/привидение)
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - radius);
        ctx.bezierCurveTo(
            centerX + radius, centerY - radius,
            centerX + radius, centerY + radius * 0.5,
            centerX + radius * 0.5, centerY + radius
        );
        ctx.bezierCurveTo(
            centerX + radius * 0.25, centerY + radius * 0.7,
            centerX, centerY + radius,
            centerX, centerY + radius
        );
        ctx.bezierCurveTo(
            centerX, centerY + radius,
            centerX - radius * 0.25, centerY + radius * 0.7,
            centerX - radius * 0.5, centerY + radius
        );
        ctx.bezierCurveTo(
            centerX - radius, centerY + radius * 0.5,
            centerX - radius, centerY - radius,
            centerX, centerY - radius
        );
        ctx.fill();

        // Обводка
        ctx.strokeStyle = darkColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Глаза (злые)
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(centerX - radius * 0.3, centerY - radius * 0.1, radius * 0.2, radius * 0.25, -0.2, 0, Math.PI * 2);
        ctx.ellipse(centerX + radius * 0.3, centerY - radius * 0.1, radius * 0.2, radius * 0.25, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Зрачки
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(centerX - radius * 0.25, centerY - radius * 0.1, radius * 0.1, 0, Math.PI * 2);
        ctx.arc(centerX + radius * 0.35, centerY - radius * 0.1, radius * 0.1, 0, Math.PI * 2);
        ctx.fill();

        return canvas;
    },

    /**
     * Анимация врага
     */
    createEnemyAnimation() {
        const frames = [];
        for (let i = 0; i < 4; i++) {
            frames.push({
                scaleX: 1 + Math.sin(i * Math.PI / 2) * 0.1,
                scaleY: 1 - Math.sin(i * Math.PI / 2) * 0.05,
                offsetY: Math.sin(i * Math.PI / 2) * 3
            });
        }
        return {
            frames: frames,
            frameDuration: 0.15
        };
    },

    /**
     * Создание спрайта кристалла XP
     */
    createGemSprite() {
        const canvas = document.createElement('canvas');
        const size = 32;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const centerX = size / 2;
        const centerY = size / 2;

        // Свечение
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, size / 2);
        gradient.addColorStop(0, 'rgba(34, 197, 94, 0.6)');
        gradient.addColorStop(1, 'rgba(34, 197, 94, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);

        // Кристалл (ромб)
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX + 8, centerY);
        ctx.lineTo(centerX, centerY + 10);
        ctx.lineTo(centerX - 8, centerY);
        ctx.closePath();
        ctx.fill();

        // Блик
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 8);
        ctx.lineTo(centerX + 4, centerY - 2);
        ctx.lineTo(centerX, centerY);
        ctx.lineTo(centerX - 2, centerY - 4);
        ctx.closePath();
        ctx.fill();

        // Обводка
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX + 8, centerY);
        ctx.lineTo(centerX, centerY + 10);
        ctx.lineTo(centerX - 8, centerY);
        ctx.closePath();
        ctx.stroke();

        return canvas;
    },

    /**
     * Создание спрайта монеты
     */
    createCoinSprite() {
        const canvas = document.createElement('canvas');
        const size = 32;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const centerX = size / 2;
        const centerY = size / 2;

        // Свечение
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, size / 2);
        gradient.addColorStop(0, 'rgba(255, 215, 0, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);

        // Монета
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
        ctx.fill();

        // Обводка
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Внутренний круг
        ctx.strokeStyle = '#daa520';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 7, 0, Math.PI * 2);
        ctx.stroke();

        // Символ
        ctx.fillStyle = '#b8860b';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', centerX, centerY);

        return canvas;
    },

    /**
     * Создание спрайта снаряда
     */
    createProjectileSprite() {
        const canvas = document.createElement('canvas');
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const centerX = size / 2;
        const centerY = size / 2;

        // Свечение
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, size / 2);
        gradient.addColorStop(0, '#fbbf24');
        gradient.addColorStop(0.5, '#f59e0b');
        gradient.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);

        // Ядро
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
        ctx.fill();

        return canvas;
    },

    /**
     * Загрузка внешних ассетов (опционально)
     */
    async loadExternalAssets() {
        const promises = [];

        for (const [name, path] of Object.entries(this.manifest)) {
            this.totalAssets++;
            
            const promise = new Promise((resolve) => {
                const img = new Image();
                img.onload = () => {
                    this.images[name] = img;
                    this.loadedAssets++;
                    resolve();
                };
                img.onerror = () => {
                    console.warn(`Failed to load: ${path}`);
                    resolve(); // Продолжаем даже при ошибке
                };
                img.src = path;
            });

            promises.push(promise);
        }

        await Promise.all(promises);
        this.loaded = true;
    },

    /**
     * Получить прогресс загрузки
     */
    getLoadProgress() {
        if (this.totalAssets === 0) return 1;
        return this.loadedAssets / this.totalAssets;
    }
};