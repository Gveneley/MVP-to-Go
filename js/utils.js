/* ============================================
   CHRONO SURVIVOR - Утилиты
   ============================================ */

const Utils = {
    /**
     * Расстояние между двумя точками
     */
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    /**
     * Угол между двумя точками (в радианах)
     */
    angle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    /**
     * Случайное число в диапазоне
     */
    random(min, max) {
        return Math.random() * (max - min) + min;
    },

    /**
     * Случайное целое число в диапазоне
     */
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * Ограничение значения
     */
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    /**
     * Форматирование времени (секунды -> MM:SS)
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * Проверка коллизии двух кругов
     */
    circleCollision(x1, y1, r1, x2, y2, r2) {
        return this.distance(x1, y1, x2, y2) < r1 + r2;
    },

    /**
     * Случайная точка на краю экрана (для спавна врагов)
     */
    randomEdgePoint(canvasWidth, canvasHeight, margin = 50) {
        const side = this.randomInt(0, 3);
        let x, y;

        switch (side) {
            case 0: // Верх
                x = this.random(0, canvasWidth);
                y = -margin;
                break;
            case 1: // Право
                x = canvasWidth + margin;
                y = this.random(0, canvasHeight);
                break;
            case 2: // Низ
                x = this.random(0, canvasWidth);
                y = canvasHeight + margin;
                break;
            case 3: // Лево
                x = -margin;
                y = this.random(0, canvasHeight);
                break;
        }

        return { x, y };
    },

    /**
     * Линейная интерполяция
     */
    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    /**
     * Случайный элемент массива
     */
    randomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    }
};