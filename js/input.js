/* ============================================
   CHRONO SURVIVOR - Система ввода
   ============================================ */

const Input = {
    keys: {},
    joystick: { active: false, x: 0, y: 0 },
    touchId: null,

    /**
     * Инициализация обработчиков ввода
     */
    init() {
        // Клавиатура
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Предотвращаем скролл страницы стрелками
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Тач для джойстика
        this.initJoystick();
    },

    /**
     * Инициализация виртуального джойстика
     */
    initJoystick() {
        const joystickZone = document.getElementById('joystick-zone');
        const joystickBase = document.getElementById('joystick-base');
        const joystickStick = document.getElementById('joystick-stick');

        if (!joystickZone) return;

        const baseRadius = 60;
        const stickMaxDistance = 35;

        joystickZone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.touchId === null) {
                const touch = e.changedTouches[0];
                this.touchId = touch.identifier;
                this.joystick.active = true;
            }
        });

        joystickZone.addEventListener('touchmove', (e) => {
            e.preventDefault();
            
            for (let touch of e.changedTouches) {
                if (touch.identifier === this.touchId) {
                    const rect = joystickBase.getBoundingClientRect();
                    const centerX = rect.left + rect.width / 2;
                    const centerY = rect.top + rect.height / 2;

                    let dx = touch.clientX - centerX;
                    let dy = touch.clientY - centerY;

                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance > stickMaxDistance) {
                        dx = (dx / distance) * stickMaxDistance;
                        dy = (dy / distance) * stickMaxDistance;
                    }

                    joystickStick.style.transform = `translate(${dx}px, ${dy}px)`;

                    // Нормализуем значения для использования в игре
                    this.joystick.x = dx / stickMaxDistance;
                    this.joystick.y = dy / stickMaxDistance;
                }
            }
        });

        const endTouch = (e) => {
            for (let touch of e.changedTouches) {
                if (touch.identifier === this.touchId) {
                    this.touchId = null;
                    this.joystick.active = false;
                    this.joystick.x = 0;
                    this.joystick.y = 0;
                    joystickStick.style.transform = 'translate(0, 0)';
                }
            }
        };

        joystickZone.addEventListener('touchend', endTouch);
        joystickZone.addEventListener('touchcancel', endTouch);
    },

    /**
     * Получение направления движения
     */
    getMovementDirection() {
        let dx = 0;
        let dy = 0;

        // Клавиатура
        if (this.keys['KeyW'] || this.keys['ArrowUp']) dy -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) dy += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) dx -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) dx += 1;

        // Джойстик (приоритет если активен)
        if (this.joystick.active) {
            dx = this.joystick.x;
            dy = this.joystick.y;
        }

        // Нормализация диагонального движения
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length > 1) {
            dx /= length;
            dy /= length;
        }

        return { x: dx, y: dy };
    },

    /**
     * Проверка нажатия клавиши
     */
    isKeyPressed(code) {
        return this.keys[code] === true;
    }
};