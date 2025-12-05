/* ============================================
   CHRONO SURVIVOR - Опыт и дроп
   ============================================ */

/**
 * Кристалл опыта
 */
class ExperienceGem {
    constructor(x, y, value = 1) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.radius = 8 + value * 2;
        this.isAlive = true;
        this.animationTime = Math.random() * Math.PI * 2;

        // Определяем цвет по ценности
        if (value >= 10) {
            this.color = '#f59e0b'; // золотой
        } else if (value >= 5) {
            this.color = '#8b5cf6'; // фиолетовый
        } else {
            this.color = '#22c55e'; // зелёный
        }

        // Магнитное притяжение
        this.isBeingPulled = false;
        this.pullSpeed = 300;
    }

    update(deltaTime, player) {
        if (!this.isAlive) return;

        const dt = deltaTime / 1000;
        this.animationTime += dt;

        const distToPlayer = Utils.distance(this.x, this.y, player.x, player.y);

        // Проверка радиуса сбора
        if (distToPlayer < player.pickupRadius) {
            this.isBeingPulled = true;
        }

        // Притяжение к игроку
        if (this.isBeingPulled) {
            const angle = Utils.angle(this.x, this.y, player.x, player.y);
            this.x += Math.cos(angle) * this.pullSpeed * dt;
            this.y += Math.sin(angle) * this.pullSpeed * dt;

            // Сбор
            if (distToPlayer < player.radius) {
                this.isAlive = false;
                return this.value; // возвращаем значение XP
            }
        }

        return 0;
    }

    render(ctx) {
        if (!this.isAlive) return;

        ctx.save();

        const float = Math.sin(this.animationTime * 3) * 3;
        const scale = 1 + Math.sin(this.animationTime * 4) * 0.1;

        // Свечение
        ctx.beginPath();
        ctx.arc(this.x, this.y + float, (this.radius + 5) * scale, 0, Math.PI * 2);
        ctx.fillStyle = this.color + '40'; // 25% прозрачности
        ctx.fill();

        // Кристалл (ромб)
        ctx.translate(this.x, this.y + float);
        ctx.rotate(Math.PI / 4 + this.animationTime * 0.5);
        ctx.scale(scale, scale);

        ctx.beginPath();
        ctx.rect(-this.radius / 2, -this.radius / 2, this.radius, this.radius);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }
}

/**
 * Монетка золота
 */
class GoldCoin {
    constructor(x, y, value = 1) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.radius = 10;
        this.isAlive = true;
        this.animationTime = Math.random() * Math.PI * 2;
        this.color = '#ffd700';
        this.isBeingPulled = false;
        this.pullSpeed = 250;
    }

    update(deltaTime, player) {
        if (!this.isAlive) return;

        const dt = deltaTime / 1000;
        this.animationTime += dt;

        const distToPlayer = Utils.distance(this.x, this.y, player.x, player.y);

        // Проверка радиуса сбора
        if (distToPlayer < player.pickupRadius) {
            this.isBeingPulled = true;
        }

        // Притяжение к игроку
        if (this.isBeingPulled) {
            const angle = Utils.angle(this.x, this.y, player.x, player.y);
            this.x += Math.cos(angle) * this.pullSpeed * dt;
            this.y += Math.sin(angle) * this.pullSpeed * dt;

            // Сбор
            if (distToPlayer < player.radius) {
                this.isAlive = false;
                return this.value;
            }
        }

        return 0;
    }

    render(ctx) {
        if (!this.isAlive) return;

        ctx.save();

        const float = Math.sin(this.animationTime * 2) * 2;
        const rotation = this.animationTime * 2;

        // Свечение
        ctx.beginPath();
        ctx.arc(this.x, this.y + float, this.radius + 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.fill();

        // Монета
        ctx.translate(this.x, this.y + float);

        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Символ $
        ctx.fillStyle = '#b8860b';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 0);

        ctx.restore();
    }
}