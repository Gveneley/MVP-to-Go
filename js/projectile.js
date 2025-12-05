/* ============================================
   CHRONO SURVIVOR - Снаряды
   ============================================ */

class Projectile {
    constructor(x, y, angle, speed, damage, radius = 8, lifespan = 3) {
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.speed = speed;
        this.damage = damage;
        this.radius = radius;
        this.lifespan = lifespan;
        this.age = 0;
        this.isAlive = true;
        this.color = '#fbbf24';
        this.pierce = 1; // сколько врагов может пробить
        this.hitEnemies = new Set();
    }

    update(deltaTime) {
        if (!this.isAlive) return;

        const dt = deltaTime / 1000;
        this.age += dt;

        // Движение
        this.x += Math.cos(this.angle) * this.speed * dt;
        this.y += Math.sin(this.angle) * this.speed * dt;

        // Время жизни
        if (this.age >= this.lifespan) {
            this.isAlive = false;
        }
    }

    /**
     * Проверка попадания во врага
     */
    checkHit(enemy, enemyIndex) {
        if (!this.isAlive || !enemy.isAlive) return false;
        if (this.hitEnemies.has(enemyIndex)) return false;

        const dist = Utils.distance(this.x, this.y, enemy.x, enemy.y);
        if (dist < this.radius + enemy.radius) {
            enemy.takeDamage(this.damage);
            this.hitEnemies.add(enemyIndex);
            
            if (this.hitEnemies.size >= this.pierce) {
                this.isAlive = false;
            }
            return true;
        }
        return false;
    }

    render(ctx) {
        if (!this.isAlive) return;

        ctx.save();

        // Свечение
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.4)';
        ctx.fill();

        // Снаряд
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Ядро
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();

        ctx.restore();
    }
}