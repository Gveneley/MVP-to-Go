/* ============================================
   CHRONO SURVIVOR - Система Level Up
   ============================================ */

/**
 * Все доступные улучшения
 */
const UpgradeDatabase = {
    // Оружия
    weapons: {
        temporal_blade: {
            id: 'temporal_blade',
            name: 'Временной клинок',
            description: 'Ближний бой вокруг игрока',
            icon: '⚔️',
            maxLevel: 8,
            type: 'weapon',
            class: TemporalBlade,
            levelDescriptions: {
                1: 'Базовый клинок',
                2: '+5 урона',
                3: '+10 радиус',
                4: 'Угол атаки 270°',
                5: '+5 урона',
                6: 'Быстрее атака',
                7: '+10 радиус',
                8: 'Атака на 360°'
            }
        },
        time_orbs: {
            id: 'time_orbs',
            name: 'Орбиты времени',
            description: 'Шары вращаются вокруг игрока',
            icon: '🔮',
            maxLevel: 8,
            type: 'weapon',
            class: TimeOrbs,
            levelDescriptions: {
                1: '2 орба',
                2: '+3 урона',
                3: '3 орба',
                4: '+5 радиус орбиты',
                5: '4 орба',
                6: '+3 урона, быстрее',
                7: '5 орбов',
                8: '6 орбов, максимум!'
            }
        },
        chrono_bolt: {
            id: 'chrono_bolt',
            name: 'Хроно-стрела',
            description: 'Стреляет в ближайшего врага',
            icon: '🏹',
            maxLevel: 8,
            type: 'weapon',
            class: ChronoBolt,
            levelDescriptions: {
                1: 'Одна стрела',
                2: '+4 урона',
                3: 'Быстрее атака',
                4: '2 стрелы',
                5: '+4 урона',
                6: '3 стрелы',
                7: '+пробивание',
                8: '4 стрелы!'
            }
        },
        time_field: {
            id: 'time_field',
            name: 'Поле времени',
            description: 'Аура урона вокруг игрока',
            icon: '💫',
            maxLevel: 8,
            type: 'weapon',
            class: TimeField,
            levelDescriptions: {
                1: 'Маленькое поле',
                2: '+радиус',
                3: '+урон',
                4: '+радиус',
                5: '+урон',
                6: '+радиус',
                7: '+урон',
                8: 'Огромное поле!'
            }
        },
        temporal_mines: {
            id: 'temporal_mines',
            name: 'Мины времени',
            description: 'Оставляет мины позади',
            icon: '💣',
            maxLevel: 8,
            type: 'weapon',
            class: TemporalMines,
            levelDescriptions: {
                1: '1 мина',
                2: '+урон',
                3: '2 мины',
                4: '+радиус взрыва',
                5: '3 мины',
                6: '+урон',
                7: '4 мины',
                8: '5 мин, замедление!'
            }
        },
        meteor_storm: {
            id: 'meteor_storm',
            name: 'Метеоритный шторм',
            description: 'Метеориты падают на врагов',
            icon: '☄️',
            maxLevel: 8,
            type: 'weapon',
            class: MeteorStorm,
            levelDescriptions: {
                1: '1 метеорит',
                2: '+урон',
                3: '+радиус',
                4: '2 метеорита',
                5: '+урон',
                6: '3 метеорита',
                7: '+урон',
                8: '4 метеорита!'
            }
        }
    },

    // Пассивные улучшения
    passives: {
        max_hp: {
            id: 'max_hp',
            name: 'Живучесть',
            description: '+20 к максимальному HP',
            icon: '❤️',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.maxHp += 20;
                player.hp += 20;
            }
        },
        speed: {
            id: 'speed',
            name: 'Скорость',
            description: '+10% к скорости движения',
            icon: '👟',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.speed *= 1.1;
            }
        },
        damage: {
            id: 'damage',
            name: 'Сила',
            description: '+15% ко всему урону',
            icon: '💪',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.damageMultiplier = (player.damageMultiplier || 1) * 1.15;
            }
        },
        attack_speed: {
            id: 'attack_speed',
            name: 'Ярость',
            description: '+10% к скорости атаки',
            icon: '⚡',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.attackSpeedMultiplier = (player.attackSpeedMultiplier || 1) * 1.1;
            }
        },
        pickup_radius: {
            id: 'pickup_radius',
            name: 'Магнетизм',
            description: '+30% к радиусу сбора',
            icon: '🧲',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.pickupRadius *= 1.3;
            }
        },
        regen: {
            id: 'regen',
            name: 'Регенерация',
            description: '+0.5 HP в секунду',
            icon: '💚',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.hpRegen = (player.hpRegen || 0) + 0.5;
            }
        },
        armor: {
            id: 'armor',
            name: 'Броня',
            description: '-10% получаемого урона',
            icon: '🛡️',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.damageReduction = (player.damageReduction || 0) + 0.1;
            }
        },
        luck: {
            id: 'luck',
            name: 'Удача',
            description: '+15% к критическому урону',
            icon: '🍀',
            maxLevel: 5,
            type: 'passive',
            effect: (player, level) => {
                player.critChance = (player.critChance || 0.05) + 0.15;
            }
        }
    }
};

/**
 * Менеджер улучшений
 */
const LevelUpManager = {
    isOpen: false,
    options: [],
    selectedIndex: -1,

    /**
     * Показать экран выбора улучшений
     */
    show(game) {
        this.isOpen = true;
        this.game = game;
        this.options = this.generateOptions(game);
        this.selectedIndex = -1;

        // Создаём UI
        this.createUI();

        // Пауза игры
        game.state = 'levelup';
    },

    /**
     * Генерация случайных опций
     */
    generateOptions(game) {
        const options = [];
        const allUpgrades = [];

        // Собираем доступные оружия
        for (const [id, weapon] of Object.entries(UpgradeDatabase.weapons)) {
            const existingWeapon = game.weapons.find(w => w.id === id);
            const currentLevel = existingWeapon ? existingWeapon.level : 0;
            
            if (currentLevel < weapon.maxLevel) {
                allUpgrades.push({
                    ...weapon,
                    currentLevel: currentLevel,
                    isNew: currentLevel === 0
                });
            }
        }

        // Собираем доступные пассивки
        for (const [id, passive] of Object.entries(UpgradeDatabase.passives)) {
            const currentLevel = game.player.passives?.[id] || 0;
            
            if (currentLevel < passive.maxLevel) {
                allUpgrades.push({
                    ...passive,
                    currentLevel: currentLevel,
                    isNew: currentLevel === 0
                });
            }
        }

        // Перемешиваем и берём 3
        const shuffled = allUpgrades.sort(() => Math.random() - 0.5);
        return shuffled.slice(0, Math.min(3, shuffled.length));
    },

    /**
     * Создание UI
     */
    createUI() {
        // Удаляем старый UI если есть
        const oldUI = document.getElementById('levelup-screen');
        if (oldUI) oldUI.remove();

        const container = document.createElement('div');
        container.id = 'levelup-screen';
        container.className = 'screen overlay active';
        container.innerHTML = `
            <div class="levelup-popup">
                <h2 class="levelup-title">⬆️ LEVEL UP! ⬆️</h2>
                <p class="levelup-level">Уровень ${this.game.player.level}</p>
                <div class="levelup-options">
                    ${this.options.map((opt, index) => `
                        <div class="levelup-option" data-index="${index}">
                            <div class="option-icon">${opt.icon}</div>
                            <div class="option-name">${opt.name}</div>
                            <div class="option-level">
                                ${opt.isNew ? '<span class="new-badge">NEW!</span>' : `Lvl ${opt.currentLevel} → ${opt.currentLevel + 1}`}
                            </div>
                            <div class="option-desc">
                                ${opt.type === 'weapon' ? opt.levelDescriptions[opt.currentLevel + 1] : opt.description}
                            </div>
                        </div>
                    `).join('')}
                </div>
                <p class="levelup-hint">Нажми 1, 2, 3 или кликни для выбора</p>
            </div>
        `;

        document.body.appendChild(container);

        // Добавляем стили
        this.addStyles();

        // Обработчики кликов
        container.querySelectorAll('.levelup-option').forEach((el, index) => {
            el.addEventListener('click', () => this.selectOption(index));
            el.addEventListener('mouseenter', () => {
                el.classList.add('hover');
            });
            el.addEventListener('mouseleave', () => {
                el.classList.remove('hover');
            });
        });

        // Обработчик клавиш
        this.keyHandler = (e) => {
            if (e.key === '1') this.selectOption(0);
            if (e.key === '2') this.selectOption(1);
            if (e.key === '3') this.selectOption(2);
        };
        window.addEventListener('keydown', this.keyHandler);
    },

    /**
     * Добавление стилей
     */
    addStyles() {
        if (document.getElementById('levelup-styles')) return;

        const style = document.createElement('style');
        style.id = 'levelup-styles';
        style.textContent = `
            #levelup-screen {
                z-index: 200;
                background: rgba(0, 0, 0, 0.9);
            }

            .levelup-popup {
                text-align: center;
                padding: 2rem;
            }

            .levelup-title {
                font-size: 2.5rem;
                color: #fbbf24;
                text-shadow: 0 0 20px #f59e0b;
                margin-bottom: 0.5rem;
                animation: levelupPulse 0.5s ease-out;
            }

            @keyframes levelupPulse {
                0% { transform: scale(0.5); opacity: 0; }
                50% { transform: scale(1.2); }
                100% { transform: scale(1); opacity: 1; }
            }

            .levelup-level {
                color: #8b5cf6;
                font-size: 1.2rem;
                margin-bottom: 1.5rem;
            }

            .levelup-options {
                display: flex;
                gap: 1rem;
                justify-content: center;
                flex-wrap: wrap;
                margin-bottom: 1.5rem;
            }

            .levelup-option {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                border: 3px solid #374151;
                border-radius: 15px;
                padding: 1.5rem;
                width: 180px;
                cursor: pointer;
                transition: all 0.3s ease;
                animation: optionSlide 0.3s ease-out backwards;
            }

            .levelup-option:nth-child(1) { animation-delay: 0.1s; }
            .levelup-option:nth-child(2) { animation-delay: 0.2s; }
            .levelup-option:nth-child(3) { animation-delay: 0.3s; }

            @keyframes optionSlide {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
            }

            .levelup-option:hover,
            .levelup-option.hover {
                border-color: #8b5cf6;
                transform: scale(1.05) translateY(-5px);
                box-shadow: 0 10px 30px rgba(139, 92, 246, 0.4);
            }

            .option-icon {
                font-size: 3rem;
                margin-bottom: 0.5rem;
            }

            .option-name {
                font-size: 1.1rem;
                font-weight: bold;
                color: #fff;
                margin-bottom: 0.3rem;
            }

            .option-level {
                font-size: 0.9rem;
                color: #8b5cf6;
                margin-bottom: 0.5rem;
            }

            .new-badge {
                background: #22c55e;
                color: #fff;
                padding: 2px 8px;
                border-radius: 10px;
                font-size: 0.8rem;
                font-weight: bold;
            }

            .option-desc {
                font-size: 0.85rem;
                color: #9ca3af;
            }

            .levelup-hint {
                color: #6b7280;
                font-size: 0.9rem;
            }
        `;
        document.head.appendChild(style);
    },

    /**
     * Выбор опции
     */
    selectOption(index) {
        if (index < 0 || index >= this.options.length) return;

        const option = this.options[index];

        if (option.type === 'weapon') {
            this.applyWeaponUpgrade(option);
        } else {
            this.applyPassiveUpgrade(option);
        }

        this.close();
    },

    /**
     * Применение улучшения оружия
     */
    applyWeaponUpgrade(option) {
        const existingWeapon = this.game.weapons.find(w => w.id === option.id);

        if (existingWeapon) {
            existingWeapon.levelUp();
        } else {
            // Создаём новое оружие
            const WeaponClass = option.class;
            const newWeapon = new WeaponClass(this.game.player);
            newWeapon.id = option.id;
            this.game.weapons.push(newWeapon);
        }
    },

    /**
     * Применение пассивного улучшения
     */
    applyPassiveUpgrade(option) {
        const player = this.game.player;
        
        if (!player.passives) player.passives = {};
        player.passives[option.id] = (player.passives[option.id] || 0) + 1;

        option.effect(player, player.passives[option.id]);
    },

    /**
     * Закрытие меню
     */
    close() {
        this.isOpen = false;

        const ui = document.getElementById('levelup-screen');
        if (ui) ui.remove();

        window.removeEventListener('keydown', this.keyHandler);

        this.game.state = 'playing';
    }
};