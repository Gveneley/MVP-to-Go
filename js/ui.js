/* ============================================
   CHRONO SURVIVOR - Пользовательский интерфейс
   ============================================ */

const UI = {
    elements: {},

    /**
     * Инициализация UI
     */
    init() {
        this.elements = {
            // Экраны
            mainMenu: document.getElementById('main-menu'),
            gameScreen: document.getElementById('game-screen'),
            pauseScreen: document.getElementById('pause-screen'),
            deathScreen: document.getElementById('death-screen'),

            // HUD
            hpFill: document.getElementById('hp-fill'),
            hpText: document.getElementById('hp-text'),
            timer: document.getElementById('timer'),
            gold: document.getElementById('gold'),
            xpFill: document.getElementById('xp-fill'),
            levelText: document.getElementById('level-text'),
            killCount: document.getElementById('kill-count'),

            // Меню
            totalGold: document.getElementById('total-gold'),

            // Экран смерти
            finalTime: document.getElementById('final-time'),
            finalKills: document.getElementById('final-kills'),
            finalGold: document.getElementById('final-gold'),

            // Кнопки
            btnPlay: document.getElementById('btn-play'),
            btnPause: document.getElementById('btn-pause'),
            btnResume: document.getElementById('btn-resume'),
            btnQuit: document.getElementById('btn-quit'),
            btnRestart: document.getElementById('btn-restart'),
            btnMenu: document.getElementById('btn-menu')
        };
    },

    /**
     * Показать экран
     */
    showScreen(screenName) {
        // Скрываем все экраны
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Показываем нужный
        const screen = this.elements[screenName];
        if (screen) {
            screen.classList.add('active');
        }
    },

    /**
     * Обновление HUD
     */
    updateHUD(player, gameTime) {
        // HP
        const hpPercent = (player.hp / player.maxHp) * 100;
        this.elements.hpFill.style.width = `${hpPercent}%`;
        this.elements.hpText.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;

        // Таймер
        this.elements.timer.textContent = `⏱️ ${Utils.formatTime(gameTime)}`;

        // Золото
        this.elements.gold.textContent = `💰 ${player.gold}`;

        // XP
        const xpPercent = (player.xp / player.xpToNextLevel) * 100;
        this.elements.xpFill.style.width = `${xpPercent}%`;
        this.elements.levelText.textContent = `Lvl ${player.level}`;

        // Убийства
        this.elements.killCount.textContent = `💀 ${player.kills}`;
    },

    /**
     * Обновление экрана смерти
     */
    updateDeathScreen(time, kills, gold) {
        this.elements.finalTime.textContent = Utils.formatTime(time);
        this.elements.finalKills.textContent = kills;
        this.elements.finalGold.textContent = gold;
    },

    /**
     * Отрисовка UI на canvas (для эффектов)
     */
    renderCanvasUI(ctx, game) {
        // Индикатор урона (красная виньетка)
        if (game.player.damageFlashTime > 0) {
            const gradient = ctx.createRadialGradient(
                game.canvas.width / 2, game.canvas.height / 2, game.canvas.width * 0.3,
                game.canvas.width / 2, game.canvas.height / 2, game.canvas.width * 0.7
            );
            gradient.addColorStop(0, 'rgba(239, 68, 68, 0)');
            gradient.addColorStop(1, `rgba(239, 68, 68, ${game.player.damageFlashTime * 3})`);

            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);
        }
    }
};