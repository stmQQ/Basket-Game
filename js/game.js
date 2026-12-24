// ==================================================
// БАЗА ПРОДУКТОВ
// ==================================================

const products = [
    {id: 1, name: "Яблоко", emoji: "🍎"},
    {id: 2, name: "Банан", emoji: "🍌"},
    {id: 3, name: "Апельсин", emoji: "🍊"},
    {id: 4, name: "Виноград", emoji: "🍇"},
    {id: 5, name: "Клубника", emoji: "🍓"},
    {id: 6, name: "Арбуз", emoji: "🍉"},
    {id: 7, name: "Киви", emoji: "🥝"},
    {id: 8, name: "Ананас", emoji: "🍍"},
    {id: 9, name: "Персик", emoji: "🍑"},
    {id: 10, name: "Груша", emoji: "🍐"},
    {id: 11, name: "Лимон", emoji: "🍋"},
    {id: 12, name: "Морковь", emoji: "🥕"},
    {id: 13, name: "Огурец", emoji: "🥒"},
    {id: 14, name: "Помидор", emoji: "🍅"},
    {id: 15, name: "Брокколи", emoji: "🥦"},
    {id: 16, name: "Картофель", emoji: "🥔"},
    {id: 17, name: "Кукуруза", emoji: "🌽"},
    {id: 18, name: "Авокадо", emoji: "🥑"},
    {id: 19, name: "Баклажан", emoji: "🍆"},
    {id: 20, name: "Перец", emoji: "🫑"},
    {id: 21, name: "Грибы", emoji: "🍄"},
    {id: 22, name: "Лук", emoji: "🧅"},
    {id: 23, name: "Чеснок", emoji: "🧄"},
    {id: 24, name: "Сыр", emoji: "🧀"},
    {id: 25, name: "Хлеб", emoji: "🍞"},
    {id: 26, name: "Яйца", emoji: "🥚"},
    {id: 27, name: "Молоко", emoji: "🥛"},
    {id: 28, name: "Рыба", emoji: "🐟"},
    {id: 29, name: "Курица", emoji: "🍗"},
    {id: 30, name: "Круассан", emoji: "🥐"},
    {id: 31, name: "Шоколад", emoji: "🍫"},
    {id: 32, name: "Печенье", emoji: "🍪"},
    {id: 33, name: "Мёд", emoji: "🍯"},
    {id: 34, name: "Арахис", emoji: "🥜"},
    {id: 35, name: "Пончик", emoji: "🍩"},
    {id: 36, name: "Багет", emoji: "🥖"}
];

// ==================================================
// НАСТРОЙКИ УРОВНЕЙ
// =================================================
const levels = [
    {
        level: 1,
        required: 3,
        total: 6,
        time: 20
    },
    {
        level: 2,
        required: 3,
        total: 9,
        time: 20
    },
    {
        level: 3,
        required: 3,
        total: 12,
        time: 20
    },
    {
        level: 4,
        required: 4,
        total: 12,
        time: 25
    },
    {
        level: 5,
        required: 4,
        total: 15,
        time: 25
    },
    {
        level: 6,
        required: 4,
        total: 18,
        time: 20
    },
    {
        level: 7,
        required: 5,
        total: 18,
        time: 25
    },
    {
        level: 8,
        required: 5,
        total: 21,
        time: 20
    },
    {
        level: 9,
        required: 6,
        total: 24,
        time: 20
    },
    {
        level: 10,
        required: 6,
        total: 27,
        time: 20
    }
];
        // ==================================================
        // СОСТОЯНИЕ ИГРЫ
        // ==================================================

        const game = {
            currentLevel: 1,
            requiredProducts: [],
            shelfProducts: [],
            collected: [],
            mistakes: 0,
            timeLeft: 0,
            startTime: 0,
            deadline: 0,
            timerId: null,
            active: false
        };

        let toastTimer = null;

        // ==================================================
        // DOM-ЭЛЕМЕНТЫ
        // ==================================================

        const $ = id => document.getElementById(id);

        const screens = {
            home: $("homeScreen"),
            game: $("gameScreen"),
            result: $("resultScreen")
        };

        // ==================================================
        // СОХРАНЕНИЕ ПРОГРЕССА
        // ==================================================

        function loadProgress() {
            try {
                const saved = JSON.parse(
                    localStorage.getItem("basketGameProgress")
                );

                if (saved && typeof saved === "object") {
                    return {
                        unlocked: Math.max(
                            1,
                            Math.min(10, Number(saved.unlocked) || 1)
                        ),
                        completed: Array.isArray(saved.completed)
                            ? saved.completed
                            : [],
                        stars: saved.stars || {}
                    };
                }
            } catch (error) {
                console.warn("Не удалось загрузить прогресс", error);
            }

            return {
                unlocked: 1,
                completed: [],
                stars: {}
            };
        }

        let progress = loadProgress();

        function saveProgress() {
            try {
                localStorage.setItem(
                    "basketGameProgress",
                    JSON.stringify(progress)
                );
            } catch (error) {
                console.warn("Не удалось сохранить прогресс", error);
            }
        }

        // ==================================================
        // ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
        // ==================================================

        function showScreen(name) {
            Object.values(screens).forEach(screen => {
                screen.classList.remove("active");
            });

            screens[name].classList.add("active");

            window.scrollTo({
                top: 0,
                behavior: "instant"
            });
        }

        // ==================================================
        // СЛУЧАЙНОЕ ПЕРЕМЕШИВАНИЕ
        // ==================================================

        function shuffle(array) {
            const result = [...array];

            for (let i = result.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));

                [result[i], result[j]] =
                    [result[j], result[i]];
            }

            return result;
        }

        // ==================================================
        // ГЛАВНОЕ МЕНЮ
        // ==================================================

        function renderLevels() {
            const container = $("levelsGrid");

            container.innerHTML = "";

            levels.forEach(level => {
                const button = document.createElement("button");

                const unlocked =
                    level.level <= progress.unlocked;

                const completed =
                    progress.completed.includes(level.level);

                button.className = "level-btn";

                button.disabled = !unlocked;

                if (completed) {
                    button.classList.add("completed");

                    button.innerHTML = `
                    ${level.level}
                    <small>⭐ ${progress.stars[level.level] || 1}</small>
                `;
                } else if (unlocked) {
                    button.classList.add("unlocked");

                    button.innerHTML = `
                    ${level.level}
                    <small>▶</small>
                `;
                } else {
                    button.innerHTML = `
                    ${level.level}
                    <small>🔒</small>
                `;
                }

                button.addEventListener("click", () => {
                    if (unlocked) {
                        startLevel(level.level);
                    }
                });

                container.appendChild(button);
            });

            $("startBtn").textContent =
                progress.completed.length > 0
                    ? "Продолжить игру"
                    : "Играть";
        }

        function goHome() {
            stopTimer();

            game.active = false;

            renderLevels();

            showScreen("home");
        }

        // ==================================================
        // ЗАПУСК УРОВНЯ
        // ==================================================

        function startLevel(levelNumber) {
            stopTimer();

            const config = levels[levelNumber - 1];

            game.currentLevel = levelNumber;
            game.collected = [];
            game.mistakes = 0;
            game.timeLeft = config.time;
            game.active = true;

            // Случайно выбираем товары для заказа.
            const shuffledProducts = shuffle(products);

            game.requiredProducts = shuffledProducts.slice(
                0,
                config.required
            );

            // Остальные товары используются как отвлекающие.
            const distractors = shuffledProducts.slice(
                config.required,
                config.total
            );

            // Объединяем товары и перемешиваем полку.
            game.shelfProducts = shuffle([
                ...game.requiredProducts,
                ...distractors
            ]);

            $("levelLabel").textContent =
                `Уровень ${levelNumber} / 10`;

            renderOrder();
            renderShelf();
            updateBasket();
            updateProgress();

            showScreen("game");

            startTimer(config.time);
        }

        // ==================================================
        // ОТОБРАЖЕНИЕ СПИСКА ПОКУПОК
        // ==================================================

        function renderOrder() {
            const container = $("orderList");

            container.innerHTML = "";

            game.requiredProducts.forEach(product => {
                const item = document.createElement("div");

                item.className = "order-item";

                item.id = `order-${product.id}`;

                item.innerHTML = `
                <span class="order-emoji">
                    ${product.emoji}
                </span>
                <span>${product.name}</span>
            `;

                container.appendChild(item);
            });
        }

        // ==================================================
        // ОТОБРАЖЕНИЕ ПОЛОК
        // ==================================================

        function renderShelf() {
            const shelf = $("shelf");

            shelf.innerHTML = "";

            game.shelfProducts.forEach((product, index) => {
                const button = document.createElement("button");

                button.className = "product";

                button.id = `product-${product.id}`;

                button.style.animationDelay =
                    `${index * 0.025}s`;

                button.innerHTML = `
                <span class="product-emoji">
                    ${product.emoji}
                </span>
                <span class="product-name">
                    ${product.name}
                </span>
            `;

                button.addEventListener("click", () => {
                    selectProduct(product, button);
                });

                shelf.appendChild(button);
            });
        }

        // ==================================================
        // ВЫБОР ПРОДУКТА
        // ==================================================

        function selectProduct(product, button) {
            if (!game.active) {
                return;
            }

            if (game.collected.includes(product.id)) {
                return;
            }

            // Проверяем, есть ли товар в заказе.
            const isRequired = game.requiredProducts.some(
                item => item.id === product.id
            );

            if (isRequired) {
                collectProduct(product, button);
            } else {
                handleMistake(button);
            }
        }

        // ==================================================
        // ПРАВИЛЬНЫЙ ВЫБОР
        // ==================================================

        function collectProduct(product, button) {
            game.collected.push(product.id);

            button.classList.add("collected");
            button.disabled = true;

            const orderItem = $(`order-${product.id}`);

            if (orderItem) {
                orderItem.classList.add("found");
            }

            animateFly(product, button);

            updateBasket();
            updateProgress();

            showToast("✓ Добавлено в корзину");

            // Проверяем завершение уровня.
            if (
                game.collected.length ===
                game.requiredProducts.length
            ) {
                game.active = false;

                stopTimer();

                setTimeout(() => {
                    finishLevel(true);
                }, 500);
            }
        }

        // ==================================================
        // НЕПРАВИЛЬНЫЙ ВЫБОР
        // ==================================================

        function handleMistake(button) {
            game.mistakes++;

            button.classList.remove("wrong");

            // Перезапуск анимации ошибки.
            void button.offsetWidth;

            button.classList.add("wrong");

            showToast("Этот товар не нужен!");

            setTimeout(() => {
                button.classList.remove("wrong");
            }, 350);
        }

        // ==================================================
        // КОРЗИНА
        // ==================================================

        function updateBasket() {
            const container = $("basketItems");

            container.innerHTML = "";

            if (game.collected.length === 0) {
                container.innerHTML = `
                <span style="font-size:13px;opacity:0.65">
                    Пока пусто
                </span>
            `;
            }

            game.collected.forEach(id => {
                const product = products.find(
                    item => item.id === id
                );

                const item = document.createElement("span");

                item.className = "basket-item";
                item.textContent = product.emoji;

                container.appendChild(item);
            });

            $("basketCount").textContent =
                `${game.collected.length}/${game.requiredProducts.length}`;
        }

        // ==================================================
        // АНИМАЦИЯ ПЕРЕЛЁТА В КОРЗИНУ
        // ==================================================

        function animateFly(product, button) {
            const source = button.getBoundingClientRect();

            const target = $("basketPanel")
                .getBoundingClientRect();

            const flying = document.createElement("div");

            flying.className = "flying";

            flying.textContent = product.emoji;

            flying.style.left = `${source.left + source.width / 2 - 20}px`;

            flying.style.top = `${source.top + source.height / 2 - 20}px`;

            document.body.appendChild(flying);

            const dx =
                target.left + target.width / 2 -
                source.left - source.width / 2;

            const dy =
                target.top + target.height / 2 -
                source.top - source.height / 2;

            requestAnimationFrame(() => {
                flying.style.transform =
                    `translate(${dx}px, ${dy}px) scale(0.3)`;

                flying.style.opacity = "0.3";
            });

            setTimeout(() => {
                flying.remove();
            }, 450);
        }

        // ==================================================
        // ПРОГРЕСС
        // ==================================================

        function updateProgress() {
            const collected = game.collected.length;

            const required = game.requiredProducts.length;

            const percent = collected / required * 100;

            $("progressFill").style.width =
                `${percent}%`;

            $("progressText").textContent =
                `${collected} / ${required}`;
        }

        // ==================================================
        // ТАЙМЕР
        // ==================================================

        function startTimer(seconds) {
            stopTimer();

            game.startTime = Date.now();

            game.deadline =
                game.startTime + seconds * 1000;

            game.timeLeft = seconds;

            renderTimer();

            game.timerId = setInterval(() => {
                if (!game.active) {
                    return;
                }

                game.timeLeft = Math.max(
                    0,
                    Math.ceil(
                        (game.deadline - Date.now()) / 1000
                    )
                );

                renderTimer();

                if (game.timeLeft <= 0) {
                    game.active = false;

                    stopTimer();

                    finishLevel(false);
                }
            }, 200);
        }

        function stopTimer() {
            if (game.timerId !== null) {
                clearInterval(game.timerId);

                game.timerId = null;
            }
        }

        function renderTimer() {
            const minutes = Math.floor(game.timeLeft / 60);

            const seconds = game.timeLeft % 60;

            $("timer").textContent =
                `⏱ ${String(minutes).padStart(2, "0")}:` +
                `${String(seconds).padStart(2, "0")}`;

            $("timer").classList.toggle(
                "warning",
                game.timeLeft <= 10
            );
        }

        // ==================================================
        // УВЕДОМЛЕНИЯ
        // ==================================================

        function showToast(message) {
            const toast = $("toast");

            toast.textContent = message;

            toast.classList.add("show");

            clearTimeout(toastTimer);

            toastTimer = setTimeout(() => {
                toast.classList.remove("show");
            }, 900);
        }

        // ==================================================
        // ПОДСЧЁТ ЗВЁЗД
        // ==================================================

        function calculateStars() {
            if (game.mistakes === 0) {
                return 3;
            }

            if (game.mistakes <= 2) {
                return 2;
            }

            return 1;
        }

        // ==================================================
        // ЗАВЕРШЕНИЕ УРОВНЯ
        // ==================================================

        function finishLevel(success) {
            stopTimer();

            game.active = false;

            const config = levels[game.currentLevel - 1];

            const elapsed = Math.min(
                config.time,
                Math.ceil((Date.now() - game.startTime) / 1000)
            );

            $("resultTime").textContent =
                `${elapsed} сек.`;

            $("resultMistakes").textContent =
                game.mistakes;

            if (success) {
                const stars = calculateStars();
                // Показываем промокод за прохождение особых уровней.
                const promoBlock = $("promoCodeBlock");

                if (game.currentLevel === 5 || game.currentLevel === 10) {
                    promoBlock.style.display = "block";

                    if (game.currentLevel === 5) {
                        $("promoTitle").textContent = "Половина пути пройдена!";
                        $("promoDescription").textContent =
                            "Поздравляем! Получи свой бонус за прохождение 5 уровня.";
                        $("promoCode").textContent = "BASKET5";
                    } else {
                        $("promoTitle").textContent = "Ты прошёл всю игру!";
                        $("promoDescription").textContent =
                            "За прохождение всех 10 уровней тебе полагается особый бонус!";
                        $("promoCode").textContent = "BASKET10";
                    }
                } else {
                    promoBlock.style.display = "none";
                }

                // Сохраняем лучший результат.
                if (!progress.completed.includes(game.currentLevel)) {
                    progress.completed.push(game.currentLevel);
                }

                progress.stars[game.currentLevel] = Math.max(
                    progress.stars[game.currentLevel] || 0,
                    stars
                );

                // Открываем следующий уровень.
                progress.unlocked = Math.max(
                    progress.unlocked,
                    Math.min(game.currentLevel + 1, 10)
                );

                saveProgress();

                $("resultIcon").textContent = "🏆";

                $("resultTitle").textContent =
                    game.currentLevel === 10
                        ? "Игра пройдена!"
                        : "Уровень пройден!";

                $("resultStars").textContent =
                    "⭐".repeat(stars) +
                    "☆".repeat(3 - stars);

                $("resultMessage").textContent =
                    game.currentLevel === 10
                        ? "Поздравляем! Ты прошёл все 10 уровней!"
                        : `Все продукты собраны! Уровень ${game.currentLevel + 1} открыт.`;

                $("nextLevelBtn").style.display =
                    game.currentLevel < 10
                        ? "block"
                        : "none";

                createConfetti();

            } else {
                $("resultIcon").textContent = "⏰";

                $("resultTitle").textContent =
                    "Время вышло!";

                $("resultStars").textContent = "";

                $("resultMessage").textContent =
                    `Собрано ${game.collected.length} из ` +
                    `${game.requiredProducts.length} продуктов. ` +
                    `Попробуй ещё раз!`;

                $("nextLevelBtn").style.display = "none";
            }

            showScreen("result");
        }

        // ==================================================
        // КОНФЕТТИ
        // ==================================================

        function createConfetti() {
            const colors = [
                "#ffcc00",
                "#ff6b6b",
                "#4ade80",
                "#60a5fa",
                "#c084fc",
                "#fb923c"
            ];

            for (let i = 0; i < 50; i++) {
                const confetti = document.createElement("div");

                confetti.className = "confetti";

                confetti.style.left =
                    `${Math.random() * 100}%`;

                confetti.style.backgroundColor =
                    colors[Math.floor(Math.random() * colors.length)];

                confetti.style.animationDelay =
                    `${Math.random() * 0.8}s`;

                confetti.style.animationDuration =
                    `${1.5 + Math.random()}s`;

                document.body.appendChild(confetti);

                setTimeout(() => {
                    confetti.remove();
                }, 3500);
            }
        }

        // ==================================================
        // ОБРАБОТЧИКИ КНОПОК
        // ==================================================

        $("startBtn").addEventListener("click", () => {
            startLevel(progress.unlocked);
        });

        $("backBtn").addEventListener("click", () => {
            goHome();
        });

        $("homeBtn").addEventListener("click", () => {
            goHome();
        });

        $("retryBtn").addEventListener("click", () => {
            startLevel(game.currentLevel);
        });

        $("copyPromoBtn").addEventListener("click", async () => {
            const code = $("promoCode").textContent;

            try {
                await navigator.clipboard.writeText(code);
                showToast("Промокод скопирован!");
            } catch (error) {
                showToast("Не удалось скопировать промокод");
            }
        });

        $("nextLevelBtn").addEventListener("click", () => {
            if (game.currentLevel < 10) {
                startLevel(game.currentLevel + 1);
            }
        });

        // ==================================================
        // ИНИЦИАЛИЗАЦИЯ
        // ==================================================

        renderLevels();

        showScreen("home");
