/* ============================================
   CHRONO SURVIVOR - Враги
   ============================================ */

/**
 * Типы врагов
 */
const EnemyTypes = {
    shadow: {
        name: 'Тень',
        hp: 5,
        damage: 5,
        speed: 80,
        radius: 15,
        color: '#374151',
        glowColor: 'rgba(55, 65, 81, 0.5)',
        xpValue: 1,
        goldValue: 1
    },
    anomaly: {
        name: 'Аномалия',
        hp: 15,
        damage: 10,
        speed: 60,
        radius: 20,
        color: '#7c3aed',
        glowColor: 'rgba(124, 58, 237, 0.5)',
        xpValue: 3,
        goldValue: 2
    },
    ghost: {
        name: 'Призрак времени',
        hp: 30,
        damage: 15,
        speed: 40,
        radius: 25,
        color: '#06b6d4',
        glowColor: 'rgba(6, 182, 212, 0.5)',
        xpValue: 5,
        goldValue: 3
    },
    golem: {
        name: 'Хроно-голем',
        hp: 80,
        damage: 25,
        speed: 30,
        radius: 35,
        color: '#dc2626',
        glowColor: 'rgba(220, 38, 38, 0.5)',
        xpValue: 10,
        goldValue: 5
    }
};

/**
 * Класс врага
 */
class Enemy {
    constructor(x, y, type = 'shadow') {
        const config = EnemyTypes[type];

        this.x = x;
        this.y = y;
        this.type = type;

        // Характеристики из конфига
        this.maxHp = config.hp;
        this.hp = this.maxHp;
        this.damage = config.damage;
        this.speed = config.speed;
        this.radius = config.radius;
        this.color = config.color;
        this.glowColor = config.glowColor;
        this.xpValue = config.xpValue;
        this.goldValue = config.goldValue;

        // Состояние
        this.isAlive = true;
        this.damageFlashTime = 0;

        // Анимация
        this.animationTime = Math.random() * Math.PI * 2;
    }

    /**
     * Обновление врага
     */
    update(deltaTime, playerX, playerY) {
        if (!this.isAlive) return;

        const dt = deltaTime / 1000;
        this.animationTime += dt;

        // Движение к игроку
        const angle = Utils.angle(this.x, this.y, playerX, playerY);
        this.x += Math.cos(angle) * this.speed * dt;
        this.y += Math.sin(angle) * this.speed * dt;

        // Таймер вспышки урона
        if (this.damageFlashTime > 0) {
            this.damageFlashTime -= dt;
        }
    }

    /**
     * Получение урона
     */
    takeDamage(amount) {
        if (!this.isAlive) return false;

        this.hp -= amount;
        this.damageFlashTime = 0.1;

        if (this.hp <= 0) {
            this.hp = 0;
            this.isAlive = false;
            return true; // враг умер
        }

        return false;
    }

    /**
     * Отрисовка врага
     */
    render(ctx) {
        if (!this.isAlive) return;

        ctx.save();

        // Вспышка при уроне
        if (this.damageFlashTime > 0) {
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 20;
        }

        // Пульсация
        const pulseScale = 1 + Math.sin(this.animationTime * 4) * 0.1;

        // Свечение
        ctx.beginPath();
        ctx.arc(this.x, this.y, (this.radius + 5) * pulseScale, 0, Math.PI * 2);
        ctx.fillStyle = this.glowColor;
        ctx.fill();

        // Тело врага
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * pulseScale, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Глаза
        const eyeOffset = this.radius * 0.3;
        const eyeRadius = this.radius * 0.15;
        
        ctx.beginPath();
        ctx.arc(this.x - eyeOffset, this.y - eyeOffset * 0.5, eyeRadius, 0, Math.PI * 2);
        ctx.arc(this.x + eyeOffset, this.y - eyeOffset * 0.5, eyeRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();

        // Полоска HP (если не полное здоровье)
        if (this.hp < this.maxHp) {
            const hpBarWidth = this.radius * 2;
            const hpBarHeight = 4;
            const hpPercent = this.hp / this.maxHp;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(this.x - hpBarWidth / 2, this.y - this.radius - 10, hpBarWidth, hpBarHeight);

            ctx.fillStyle = '#ef4444';
            ctx.fillRect(this.x - hpBarWidth / 2, this.y - this.radius - 10, hpBarWidth * hpPercent, hpBarHeight);
        }

        ctx.restore();
    }
}

/**
 * Система спавна врагов
 */
const EnemySpawner = {
    // Волны спавна (минута -> какие враги)
    waves: [
        { time: 0, types: ['shadow'], rate: 1.0, max: 20 },
        { time: 1, types: ['shadow', 'anomaly'], rate: 1.5, max: 30 },
        { time: 3, types: ['shadow', 'anomaly', 'ghost'], rate: 2.0, max: 40 },
        { time: 5, types: ['anomaly', 'ghost', 'golem'], rate: 2.5, max: 50 },
        { time: 8, types: ['ghost', 'golem'], rate: 3.0, max: 60 },
        { time: 12, types: ['golem'], rate: 3.5, max: 70 }
    ],

    /**
     * Получить текущую волну по времени
     */
    getCurrentWave(gameTimeSeconds) {
        const minutes = gameTimeSeconds / 60;
        let currentWave = this.waves[0];

        for (const wave of this.waves) {
            if (minutes >= wave.time) {
                currentWave = wave;
            }
        }

        return currentWave;
    },

    /**
     * Создать врага для текущей волны
     */
    spawnEnemy(gameTimeSeconds, canvasWidth, canvasHeight, playerX, playerY) {
        const wave = this.getCurrentWave(gameTimeSeconds);
        const type = Utils.randomElement(wave.types);
        
        // Спавн за пределами экрана, но в направлении игрока
        const spawnDistance = Math.max(canvasWidth, canvasHeight) * 0.6;
        const angle = Math.random() * Math.PI * 2;
        
        const x = playerX + Math.cos(angle) * spawnDistance;
        const y = playerY + Math.sin(angle) * spawnDistance;

        return new Enemy(x, y, type);
    }
};