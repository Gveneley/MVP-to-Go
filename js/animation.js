/* ============================================
   CHRONO SURVIVOR - Система анимаций
   ============================================ */

class SpriteAnimation {
    constructor(config) {
        this.image = config.image;
        this.frameCount = config.frameCount || 1;
        this.frameWidth = config.frameWidth;
        this.frameHeight = config.frameHeight;
        this.frameDuration = config.frameDuration || 0.1;
        
        this.currentFrame = 0;
        this.elapsedTime = 0;
        this.isPlaying = true;
        this.loop = true;
    }

    update(deltaTime) {
        if (!this.isPlaying) return;

        this.elapsedTime += deltaTime / 1000;

        if (this.elapsedTime >= this.frameDuration) {
            this.elapsedTime -= this.frameDuration;
            this.currentFrame++;

            if (this.currentFrame >= this.frameCount) {
                if (this.loop) {
                    this.currentFrame = 0;
                } else {
                    this.currentFrame = this.frameCount - 1;
                    this.isPlaying = false;
                }
            }
        }
    }

    draw(ctx, x, y, width, height, flipX = false) {
        const sourceX = this.currentFrame * this.frameWidth;
        const sourceY = 0;

        ctx.save();

        if (flipX) {
            ctx.translate(x + width / 2, y);
            ctx.scale(-1, 1);
            ctx.translate(-width / 2, 0);
            x = 0;
            y = 0;
        }

        ctx.drawImage(
            this.image,
            sourceX, sourceY,
            this.frameWidth, this.frameHeight,
            x - width / 2, y - height / 2,
            width, height
        );

        ctx.restore();
    }

    reset() {
        this.currentFrame = 0;
        this.elapsedTime = 0;
        this.isPlaying = true;
    }
}

/**
 * Класс для управления несколькими анимациями
 */
class AnimationController {
    constructor() {
        this.animations = {};
        this.currentAnimation = null;
        this.currentName = '';
    }

    add(name, animation) {
        this.animations[name] = animation;
        if (!this.currentAnimation) {
            this.play(name);
        }
    }

    play(name) {
        if (this.currentName === name) return;
        
        if (this.animations[name]) {
            this.currentName = name;
            this.currentAnimation = this.animations[name];
            this.currentAnimation.reset();
        }
    }

    update(deltaTime) {
        if (this.currentAnimation) {
            this.currentAnimation.update(deltaTime);
        }
    }

    draw(ctx, x, y, width, height, flipX = false) {
        if (this.currentAnimation) {
            this.currentAnimation.draw(ctx, x, y, width, height, flipX);
        }
    }
}

/**
 * Эффекты частиц
 */
class Particle {
    constructor(x, y, config = {}) {
        this.x = x;
        this.y = y;
        this.vx = config.vx || (Math.random() - 0.5) * 100;
        this.vy = config.vy || (Math.random() - 0.5) * 100;
        this.life = config.life || 1;
        this.maxLife = this.life;
        this.size = config.size || 5;
        this.color = config.color || '#fff';
        this.gravity = config.gravity || 0;
        this.friction = config.friction || 0.98;
        this.shrink = config.shrink !== false;
    }

    update(deltaTime) {
        const dt = deltaTime / 1000;

        this.vy += this.gravity * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.life -= dt;

        return this.life > 0;
    }

    render(ctx) {
        const alpha = this.life / this.maxLife;
        const size = this.shrink ? this.size * alpha : this.size;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

/**
 * Система частиц
 */
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, count, config = {}) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, {
                ...config,
                vx: (config.vx || 0) + (Math.random() - 0.5) * (config.spread || 100),
                vy: (config.vy || 0) + (Math.random() - 0.5) * (config.spread || 100)
            }));
        }
    }

    // Эффект при смерти врага
    emitEnemyDeath(x, y, color) {
        this.emit(x, y, 15, {
            color: color,
            size: 8,
            life: 0.5,
            spread: 150,
            gravity: 200,
            friction: 0.95
        });
    }

    // Эффект при уроне игроку
    emitPlayerDamage(x, y) {
        this.emit(x, y, 10, {
            color: '#ef4444',
            size: 6,
            life: 0.3,
            spread: 100
        });
    }

    // Эффект сбора XP
    emitXPCollect(x, y) {
        this.emit(x, y, 8, {
            color: '#22c55e',
            size: 4,
            life: 0.4,
            spread: 50,
            vy: -50
        });
    }

    // Эффект level up
    emitLevelUp(x, y) {
        for (let i = 0; i < 30; i++) {
            const angle = (i / 30) * Math.PI * 2;
            const speed = 200;
            this.particles.push(new Particle(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: '#fbbf24',
                size: 8,
                life: 0.8,
                friction: 0.92
            }));
        }
    }

    update(deltaTime) {
        this.particles = this.particles.filter(p => p.update(deltaTime));
    }

    render(ctx) {
        this.particles.forEach(p => p.render(ctx));
    }
}