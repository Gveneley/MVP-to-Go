/* ============================================
   CHRONO SURVIVOR - Игрок (ОБНОВЛЁННЫЙ)
   ============================================ */

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;

        // Характеристики
        this.maxHp = 100;
        this.hp = this.maxHp;
        this.speed = 200;
        this.radius = 20;

        // Множители
        this.damageMultiplier = 1;
        this.attackSpeedMultiplier = 1;
        this.damageReduction = 0;
        this.critChance = 0.05;
        this.hpRegen = 0;

        // Пассивные улучшения
        this.passives = {};

        // Визуал
        this.color = '#8b5cf6';
        this.glowColor = 'rgba(139, 92, 246, 0.5)';

        // Состояние
        this.isAlive = true;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.invincibleDuration = 0.5;

        // Направление
        this.facingAngle = 0;
        this.lastMoveDirection = { x: 1, y: 0 };
        this.isMoving = false;
        this.flipX = false;

        // Опыт
        this.level = 1;
        this.xp = 0;
        this.xpToNextLevel = 10;

        // Статистика
        this.kills = 0;
        this.gold = 0;

        // Сбор
        this.pickupRadius = 60;

        // Анимация
        this.animationTime = 0;
        this.damageFlashTime = 0;
        this.frameIndex = 0;
        this.frameTimer = 0;
        this.frameDuration = 0.15;

        // Спрайт анимации
        this.animation = null;
        this.setupAnimation();
    }

    setupAnimation() {
        if (Assets.animations) {
            this.idleAnim = Assets.animations.player_idle;
            this.runAnim = Assets.animations.player_run;
        }
    }

    update(deltaTime, canvasWidth, canvasHeight) {
        if (!this.isAlive) return;

        const dt = deltaTime / 1000;
        this.animationTime += dt;

        // Регенерация HP
        if (this.hpRegen > 0 && this.hp < this.maxHp) {
            this.hp = Math.min(this.maxHp, this.hp + this.hpRegen * dt);
        }

        const dir = Input.getMovementDirection();

        // Движение
        this.isMoving = dir.x !== 0 || dir.y !== 0;

        if (this.isMoving) {
            this.x += dir.x * this.speed * dt;
            this.y += dir.y * this.speed * dt;

            this.lastMoveDirection = { x: dir.x, y: dir.y };
            this.facingAngle = Math.atan2(dir.y, dir.x);

            // Определяем направление спрайта
            if (dir.x < 0) this.flipX = true;
            else if (dir.x > 0) this.flipX = false;
        }

        // Ограничение
        this.x = Utils.clamp(this.x, this.radius, canvasWidth - this.radius);
        this.y = Utils.clamp(this.y, this.radius, canvasHeight - this.radius);

        // Неуязвимость
        if (this.invincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }

        if (this.damageFlashTime > 0) {
            this.damageFlashTime -= dt;
        }

        // Анимация
        this.frameTimer += dt;
        const animDuration = this.isMoving ? 0.1 : 0.2;
        if (this.frameTimer >= animDuration) {
            this.frameTimer = 0;
            this.frameIndex = (this.frameIndex + 1) % 4;
        }
    }

    takeDamage(amount) {
        if (this.invincible || !this.isAlive) return false;

        // Применяем защиту
        const actualDamage = amount * (1 - Math.min(this.damageReduction, 0.7));
        this.hp -= actualDamage;
        this.damageFlashTime = 0.15;

        // Частицы урона
        if (window.game?.particles) {
            window.game.particles.emitPlayerDamage(this.x, this.y);
        }

        if (this.hp <= 0) {
            this.hp = 0;
            this.isAlive = false;
            return true;
        }

        this.invincible = true;
        this.invincibleTimer = this.invincibleDuration;
        return false;
    }

    heal(amount) {
        this.hp = Math.min(this.hp + amount, this.maxHp);
    }

    addXP(amount) {
        this.xp += amount;

        if (this.xp >= this.xpToNextLevel) {
            this.levelUp();
            return true;
        }
        return false;
    }

    levelUp() {
        this.level++;
        this.xp -= this.xpToNextLevel;
        this.xpToNextLevel = Math.floor(10 * Math.pow(1.15, this.level - 1));
        this.heal(10);

        // Частицы level up
        if (window.game?.particles) {
            window.game.particles.emitLevelUp(this.x, this.y);
        }
    }

    render(ctx) {
        ctx.save();

        // Мигание при неуязвимости
        if (this.invincible && Math.floor(this.animationTime * 15) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        // Вспышка урона
        if (this.damageFlashTime > 0) {
            ctx.filter = 'brightness(2) saturate(0.5)';
        }

        // Используем спрайт если есть
        if (Assets.loaded && Assets.images.player) {
            const anim = this.isMoving ? this.runAnim : this.idleAnim;
            if (anim) {
                const frameX = this.frameIndex * anim.frameWidth;
                const size = 50;

                ctx.save();
                if (this.flipX) {
                    ctx.translate(this.x, this.y);
                    ctx.scale(-1, 1);
                    ctx.drawImage(
                        anim.image,
                        frameX, 0, anim.frameWidth, anim.frameHeight,
                        -size/2, -size/2, size, size
                    );
                } else {
                    ctx.drawImage(
                        anim.image,
                        frameX, 0, anim.frameWidth, anim.frameHeight,
                        this.x - size/2, this.y - size/2, size, size
                    );
                }
                ctx.restore();
            }
        } else {
            // Fallback: рисуем программно
            this.renderFallback(ctx);
        }

        ctx.restore();
    }

    renderFallback(ctx) {
        const bounce = this.isMoving ? Math.sin(this.animationTime * 15) * 3 : Math.sin(this.animationTime * 3) * 1;

        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 22, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Свечение
        ctx.beginPath();
        ctx.arc(this.x, this.y - bounce, this.radius + 8 + Math.sin(this.animationTime * 4) * 2, 0, Math.PI * 2);
        ctx.fillStyle = this.glowColor;
        ctx.fill();

        // Тело
        ctx.beginPath();
        ctx.arc(this.x, this.y - bounce, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Глаза
        const eyeOffsetX = this.flipX ? 5 : -5;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - 7, this.y - 4 - bounce, 5, 0, Math.PI * 2);
        ctx.arc(this.x + 7, this.y - 4 - bounce, 5, 0, Math.PI * 2);
        ctx.fill();

        // Зрачки (смотрят в направлении движения)
        const pupilOffset = this.isMoving ? 2 : 0;
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(this.x - 7 + (this.flipX ? -pupilOffset : pupilOffset), this.y - 4 - bounce, 2.5, 0, Math.PI * 2);
        ctx.arc(this.x + 7 + (this.flipX ? -pupilOffset : pupilOffset), this.y - 4 - bounce, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Индикатор направления
        const indicatorDist = this.radius + 12;
        const indicatorX = this.x + Math.cos(this.facingAngle) * indicatorDist;
        const indicatorY = this.y - bounce + Math.sin(this.facingAngle) * indicatorDist;

        ctx.beginPath();
        ctx.arc(indicatorX, indicatorY, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
    }
}