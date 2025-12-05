/* ============================================
   CHRONO SURVIVOR - Система оружия (ОБНОВЛЁННАЯ)
   ============================================ */

/**
 * Базовый класс оружия
 */
class Weapon {
    constructor(owner) {
        this.owner = owner;
        this.id = 'base';
        this.name = 'Базовое оружие';
        this.level = 1;
        this.maxLevel = 8;

        this.damage = 10;
        this.cooldown = 1.0;
        this.currentCooldown = 0;

        this.projectiles = [];
    }

    update(deltaTime, enemies) {
        const dt = deltaTime / 1000;

        if (this.currentCooldown > 0) {
            this.currentCooldown -= dt;
        }

        if (this.currentCooldown <= 0) {
            this.attack(enemies);
            this.currentCooldown = this.cooldown / (this.owner.attackSpeedMultiplier || 1);
        }

        this.projectiles.forEach(p => p.update(deltaTime));
        this.projectiles = this.projectiles.filter(p => p.isAlive);
    }

    attack(enemies) {}

    render(ctx) {
        this.projectiles.forEach(p => p.render(ctx));
    }

    levelUp() {
        if (this.level < this.maxLevel) {
            this.level++;
            this.onLevelUp();
        }
    }

    onLevelUp() {
        this.damage *= 1.15;
    }

    getDamage() {
        return this.damage * (this.owner.damageMultiplier || 1);
    }
}

/**
 * Временной клинок
 */
class TemporalBlade extends Weapon {
    constructor(owner) {
        super(owner);
        this.id = 'temporal_blade';
        this.name = 'Временной клинок';
        this.damage = 20;
        this.cooldown = 1.0;
        this.range = 80;
        this.arcAngle = Math.PI;
        this.swingDuration = 0.25;
        this.swingTime = 0;
        this.isSwinging = false;
        this.swingDirection = 0;
    }

    attack(enemies) {
        this.isSwinging = true;
        this.swingTime = this.swingDuration;
        this.swingDirection = this.owner.facingAngle;

        enemies.forEach(enemy => {
            if (!enemy.isAlive) return;

            const dist = Utils.distance(this.owner.x, this.owner.y, enemy.x, enemy.y);
            if (dist <= this.range + enemy.radius) {
                const angleToEnemy = Utils.angle(this.owner.x, this.owner.y, enemy.x, enemy.y);
                let angleDiff = angleToEnemy - this.swingDirection;
                
                while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

                if (Math.abs(angleDiff) <= this.arcAngle / 2) {
                    const killed = enemy.takeDamage(this.getDamage());
                    if (killed && window.game?.particles) {
                        window.game.particles.emitEnemyDeath(enemy.x, enemy.y, enemy.color);
                    }
                }
            }
        });
    }

    update(deltaTime, enemies) {
        const dt = deltaTime / 1000;

        if (this.currentCooldown > 0) {
            this.currentCooldown -= dt;
        }

        if (this.currentCooldown <= 0) {
            this.attack(enemies);
            this.currentCooldown = this.cooldown / (this.owner.attackSpeedMultiplier || 1);
        }

        if (this.swingTime > 0) {
            this.swingTime -= dt;
            if (this.swingTime <= 0) {
                this.isSwinging = false;
            }
        }
    }

    render(ctx) {
        if (!this.isSwinging) return;

        ctx.save();
        ctx.translate(this.owner.x, this.owner.y);
        ctx.rotate(this.swingDirection);

        const progress = 1 - (this.swingTime / this.swingDuration);
        const sweepAngle = this.arcAngle * progress - this.arcAngle / 2;

        // Размытый след
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, this.range, -this.arcAngle / 2, sweepAngle);
        ctx.closePath();

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.range);
        gradient.addColorStop(0, 'rgba(139, 92, 246, 0.1)');
        gradient.addColorStop(1, 'rgba(139, 92, 246, 0.5)');
        ctx.fillStyle = gradient;
        ctx.fill();

        // Лезвие
        const bladeX = Math.cos(sweepAngle) * this.range;
        const bladeY = Math.sin(sweepAngle) * this.range;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(bladeX, bladeY);
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }

    onLevelUp() {
        this.damage += 8;
        if (this.level === 3) this.range += 15;
        if (this.level === 4) this.arcAngle = Math.PI * 1.5;
        if (this.level === 5) this.damage += 10;
        if (this.level === 6) this.cooldown = 0.8;
        if (this.level === 7) this.range += 20;
        if (this.level === 8) this.arcAngle = Math.PI * 2;
    }
}

/**
 * Орбиты времени
 */
class TimeOrbs extends Weapon {
    constructor(owner) {
        super(owner);
        this.id = 'time_orbs';
        this.name = 'Орбиты времени';
        this.damage = 12;
        this.orbCount = 2;
        this.orbitRadius = 70;
        this.orbRadius = 15;
        this.rotationSpeed = 2.5;
        this.currentAngle = 0;
        this.hitCooldowns = new Map();
        this.hitCooldownTime = 0.3;
    }

    update(deltaTime, enemies) {
        const dt = deltaTime / 1000;
        this.currentAngle += this.rotationSpeed * dt;

        for (const [key, value] of this.hitCooldowns) {
            const newValue = value - dt;
            if (newValue <= 0) {
                this.hitCooldowns.delete(key);
            } else {
                this.hitCooldowns.set(key, newValue);
            }
        }

        for (let i = 0; i < this.orbCount; i++) {
            const angle = this.currentAngle + (i / this.orbCount) * Math.PI * 2;
            const orbX = this.owner.x + Math.cos(angle) * this.orbitRadius;
            const orbY = this.owner.y + Math.sin(angle) * this.orbitRadius;

            enemies.forEach((enemy, index) => {
                if (!enemy.isAlive) return;

                const dist = Utils.distance(orbX, orbY, enemy.x, enemy.y);
                if (dist < this.orbRadius + enemy.radius) {
                    const key = `${i}-${index}`;
                    if (!this.hitCooldowns.has(key)) {
                        enemy.takeDamage(this.getDamage());
                        this.hitCooldowns.set(key, this.hitCooldownTime);
                    }
                }
            });
        }
    }

    render(ctx) {
        for (let i = 0; i < this.orbCount; i++) {
            const angle = this.currentAngle + (i / this.orbCount) * Math.PI * 2;
            const orbX = this.owner.x + Math.cos(angle) * this.orbitRadius;
            const orbY = this.owner.y + Math.sin(angle) * this.orbitRadius;

            // Траектория
            ctx.beginPath();
            ctx.arc(this.owner.x, this.owner.y, this.orbitRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Свечение
            const gradient = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, this.orbRadius + 10);
            gradient.addColorStop(0, 'rgba(6, 182, 212, 0.6)');
            gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
            ctx.beginPath();
            ctx.arc(orbX, orbY, this.orbRadius + 10, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Орб
            ctx.beginPath();
            ctx.arc(orbX, orbY, this.orbRadius, 0, Math.PI * 2);
            ctx.fillStyle = '#06b6d4';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Блик
            ctx.beginPath();
            ctx.arc(orbX - this.orbRadius * 0.3, orbY - this.orbRadius * 0.3, this.orbRadius * 0.3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.fill();
        }
    }

    onLevelUp() {
        this.damage += 4;
        if (this.level % 2 === 1) {
            this.orbCount++;
        }
        this.orbitRadius += 8;
        this.rotationSpeed += 0.3;
    }
}

/**
 * Хроно-стрела - стреляет в ближайшего врага
 */
class ChronoBolt extends Weapon {
    constructor(owner) {
        super(owner);
        this.id = 'chrono_bolt';
        this.name = 'Хроно-стрела';
        this.damage = 15;
        this.cooldown = 0.8;
        this.projectileSpeed = 400;
        this.projectileCount = 1;
        this.pierce = 1;
    }

    attack(enemies) {
        // Находим ближайших врагов
        const sortedEnemies = enemies
            .filter(e => e.isAlive)
            .map(e => ({
                enemy: e,
                dist: Utils.distance(this.owner.x, this.owner.y, e.x, e.y)
            }))
            .sort((a, b) => a.dist - b.dist)
            .slice(0, this.projectileCount);

        sortedEnemies.forEach(({ enemy }) => {
            const angle = Utils.angle(this.owner.x, this.owner.y, enemy.x, enemy.y);
            
            const proj = new Projectile(
                this.owner.x,
                this.owner.y,
                angle,
                this.projectileSpeed,
                this.getDamage(),
                10,
                3
            );
            proj.pierce = this.pierce;
            proj.color = '#a855f7';
            this.projectiles.push(proj);
        });
    }

    onLevelUp() {
        this.damage += 5;
        if (this.level === 3) this.cooldown = 0.6;
        if (this.level === 4) this.projectileCount = 2;
        if (this.level === 6) this.projectileCount = 3;
        if (this.level === 7) this.pierce = 3;
        if (this.level === 8) this.projectileCount = 4;
    }
}

/**
 * Поле времени - аура урона
 */
class TimeField extends Weapon {
    constructor(owner) {
        super(owner);
        this.id = 'time_field';
        this.name = 'Поле времени';
        this.damage = 5;
        this.cooldown = 0.5;
        this.radius = 60;
    }

    attack(enemies) {
        enemies.forEach(enemy => {
            if (!enemy.isAlive) return;

            const dist = Utils.distance(this.owner.x, this.owner.y, enemy.x, enemy.y);
            if (dist <= this.radius + enemy.radius) {
                enemy.takeDamage(this.getDamage());
            }
        });
    }

    render(ctx) {
        // Поле
        const gradient = ctx.createRadialGradient(
            this.owner.x, this.owner.y, 0,
            this.owner.x, this.owner.y, this.radius
        );
        gradient.addColorStop(0, 'rgba(168, 85, 247, 0.1)');
        gradient.addColorStop(0.7, 'rgba(168, 85, 247, 0.2)');
        gradient.addColorStop(1, 'rgba(168, 85, 247, 0)');

        ctx.beginPath();
        ctx.arc(this.owner.x, this.owner.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Обводка
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Анимированные частицы внутри поля
        const time = Date.now() / 1000;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + time;
            const r = this.radius * 0.7;
            const x = this.owner.x + Math.cos(angle) * r;
            const y = this.owner.y + Math.sin(angle) * r;

            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#a855f7';
            ctx.fill();
        }
    }

    onLevelUp() {
        this.damage += 3;
        this.radius += 15;
        if (this.level >= 5) this.cooldown = 0.4;
    }
}

/**
 * Мины времени
 */
class TemporalMines extends Weapon {
    constructor(owner) {
        super(owner);
        this.id = 'temporal_mines';
        this.name = 'Мины времени';
        this.damage = 30;
        this.cooldown = 2.0;
        this.mineCount = 1;
        this.explosionRadius = 50;
        this.mines = [];
        this.mineLifetime = 10;
    }

    attack(enemies) {
        for (let i = 0; i < this.mineCount; i++) {
            const offsetAngle = (i / this.mineCount) * Math.PI * 2 + Math.random() * 0.5;
            const offsetDist = 30 + Math.random() * 20;

            this.mines.push({
                x: this.owner.x + Math.cos(offsetAngle) * offsetDist,
                y: this.owner.y + Math.sin(offsetAngle) * offsetDist,
                life: this.mineLifetime,
                triggered: false,
                explosionTime: 0
            });
        }
    }

    update(deltaTime, enemies) {
        super.update(deltaTime, enemies);
        const dt = deltaTime / 1000;

        this.mines = this.mines.filter(mine => {
            mine.life -= dt;

            if (mine.triggered) {
                mine.explosionTime += dt;
                return mine.explosionTime < 0.3;
            }

            // Проверяем врагов рядом
            for (const enemy of enemies) {
                if (!enemy.isAlive) continue;

                const dist = Utils.distance(mine.x, mine.y, enemy.x, enemy.y);
                if (dist < enemy.radius + 20) {
                    // Взрыв!
                    mine.triggered = true;
                    mine.explosionTime = 0;

                    // Урон всем в радиусе
                    enemies.forEach(e => {
                        if (!e.isAlive) return;
                        const d = Utils.distance(mine.x, mine.y, e.x, e.y);
                        if (d < this.explosionRadius + e.radius) {
                            e.takeDamage(this.getDamage());
                        }
                    });

                    // Частицы
                    if (window.game?.particles) {
                        window.game.particles.emit(mine.x, mine.y, 20, {
                            color: '#f97316',
                            size: 10,
                            life: 0.5,
                            spread: 200,
                            gravity: 100
                        });
                    }

                    break;
                }
            }

            return mine.life > 0;
        });
    }

    render(ctx) {
        super.render(ctx);

        this.mines.forEach(mine => {
            if (mine.triggered) {
                // Анимация взрыва
                const progress = mine.explosionTime / 0.3;
                const radius = this.explosionRadius * (0.5 + progress);
                const alpha = 1 - progress;

                ctx.beginPath();
                ctx.arc(mine.x, mine.y, radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(249, 115, 22, ${alpha * 0.5})`;
                ctx.fill();
                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                ctx.lineWidth = 3;
                ctx.stroke();
            } else {
                // Мина
                const pulse = Math.sin(Date.now() / 200) * 0.2 + 1;

                ctx.beginPath();
                ctx.arc(mine.x, mine.y, 12 * pulse, 0, Math.PI * 2);
                ctx.fillStyle = '#f97316';
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Индикатор
                ctx.beginPath();
                ctx.arc(mine.x, mine.y, 5, 0, Math.PI * 2);
                ctx.fillStyle = mine.life < 3 ? '#ef4444' : '#22c55e';
                ctx.fill();
            }
        });
    }

    onLevelUp() {
        this.damage += 10;
        if (this.level === 3) this.mineCount = 2;
        if (this.level === 4) this.explosionRadius = 70;
        if (this.level === 5) this.mineCount = 3;
        if (this.level === 7) this.mineCount = 4;
        if (this.level === 8) this.mineCount = 5;
    }
}

/**
 * Метеоритный шторм
 */
class MeteorStorm extends Weapon {
    constructor(owner) {
        super(owner);
        this.id = 'meteor_storm';
        this.name = 'Метеоритный шторм';
        this.damage = 40;
        this.cooldown = 3.0;
        this.meteorCount = 1;
        this.explosionRadius = 60;
        this.meteors = [];
    }

    attack(enemies) {
        const aliveEnemies = enemies.filter(e => e.isAlive);
        
        for (let i = 0; i < this.meteorCount; i++) {
            let targetX, targetY;

            if (aliveEnemies.length > 0) {
                // Целимся во врага
                const target = Utils.randomElement(aliveEnemies);
                targetX = target.x + (Math.random() - 0.5) * 50;
                targetY = target.y + (Math.random() - 0.5) * 50;
            } else {
                // Случайное место рядом с игроком
                const angle = Math.random() * Math.PI * 2;
                const dist = 100 + Math.random() * 150;
                targetX = this.owner.x + Math.cos(angle) * dist;
                targetY = this.owner.y + Math.sin(angle) * dist;
            }

            this.meteors.push({
                targetX: targetX,
                targetY: targetY,
                x: targetX + (Math.random() - 0.5) * 100,
                y: targetY - 400,
                fallTime: 0,
                fallDuration: 0.5,
                exploded: false,
                explosionTime: 0
            });
        }
    }

    update(deltaTime, enemies) {
        super.update(deltaTime, enemies);
        const dt = deltaTime / 1000;

        this.meteors = this.meteors.filter(meteor => {
            if (meteor.exploded) {
                meteor.explosionTime += dt;
                return meteor.explosionTime < 0.4;
            }

            meteor.fallTime += dt;
            const progress = meteor.fallTime / meteor.fallDuration;

            if (progress >= 1) {
                // Удар!
                meteor.exploded = true;
                meteor.x = meteor.targetX;
                meteor.y = meteor.targetY;

                // Урон
                enemies.forEach(e => {
                    if (!e.isAlive) return;
                    const d = Utils.distance(meteor.x, meteor.y, e.x, e.y);
                    if (d < this.explosionRadius + e.radius) {
                        e.takeDamage(this.getDamage());
                    }
                });

                // Частицы
                if (window.game?.particles) {
                    window.game.particles.emit(meteor.x, meteor.y, 25, {
                        color: '#ef4444',
                        size: 12,
                        life: 0.6,
                        spread: 250,
                        gravity: 150
                    });
                }
            } else {
                meteor.x = Utils.lerp(meteor.x, meteor.targetX, progress);
                meteor.y = Utils.lerp(meteor.y - 400, meteor.targetY, progress * progress);
            }

            return true;
        });
    }

    render(ctx) {
        super.render(ctx);

        this.meteors.forEach(meteor => {
            if (meteor.exploded) {
                // Взрыв
                const progress = meteor.explosionTime / 0.4;
                const radius = this.explosionRadius * (0.3 + progress * 0.7);
                const alpha = 1 - progress;

                ctx.beginPath();
                ctx.arc(meteor.x, meteor.y, radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(239, 68, 68, ${alpha * 0.6})`;
                ctx.fill();
            } else {
                // Индикатор падения
                ctx.beginPath();
                ctx.arc(meteor.targetX, meteor.targetY, this.explosionRadius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
                ctx.setLineDash([5, 5]);
                ctx.stroke();
                ctx.setLineDash([]);

                // Метеорит
                const gradient = ctx.createRadialGradient(meteor.x, meteor.y, 0, meteor.x, meteor.y, 20);
                gradient.addColorStop(0, '#fbbf24');
                gradient.addColorStop(0.5, '#ef4444');
                gradient.addColorStop(1, '#7f1d1d');

                ctx.beginPath();
                ctx.arc(meteor.x, meteor.y, 18, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                // Хвост
                ctx.beginPath();
                ctx.moveTo(meteor.x - 10, meteor.y);
                ctx.lineTo(meteor.x, meteor.y - 60);
                ctx.lineTo(meteor.x + 10, meteor.y);
                ctx.fillStyle = 'rgba(251, 191, 36, 0.6)';
                ctx.fill();
            }
        });
    }

    onLevelUp() {
        this.damage += 15;
        if (this.level === 3) this.explosionRadius = 80;
        if (this.level === 4) this.meteorCount = 2;
        if (this.level === 6) this.meteorCount = 3;
        if (this.level === 8) this.meteorCount = 4;
    }
}