# HerdWatch Live · Аманкулов Нуралы, Усибалиев Ескендыр, Равшанбеков Асадбек

Распакуйте в новую папку. Откройте index.html. Интернет, установка пакетов и обучение не нужны. Ctrl+0, затем F11 для проектора.
Flight → DDQN → Learned → Assist On → Run. По умолчанию 10 шагов в секунду. Pause останавливает, Step выполняет секунду, повторный Run продолжает. Fast finish пропускает анимацию. Не меняйте настройки в полёте: смена условия запускает миссию заново. Слева над полем заряд, справа прогресс. Fixes — замены направления, Group — дополнительные сдвиги соседей. Жёлтый маршрут — подлёт. Точка сбора — ворота справа.
Выберите вид и щёлкните по полю на паузе, правая кнопка удаляет. Manual flight сбрасывает миссию. WASD двигает дрон, Space даёт сигнал соседнему животному. Куры и собаки — жители, не цели. Compare сравнивает текущий старт. Экспорт CSV — только для этой карты. Автоматический бюджет в демо отличается от фиксированного теста.

## Повтор эксперимента
Node.js 24 и Python 3.12 без пакетов. В копии папки:
    node train.cjs
    python assemble.py
    node verify.cjs
Команды обновляют веса, CSV и index.html. Тест имитирует DOM и кадры, а не настоящий браузер. Шаблон studio.html.in обрабатывается assemble.py, а не запускается напрямую. legacy — прежняя Q-learning версия и её запись, не демонстрация DDQN. Перед защитой запишите экран текущей версии.

## Target selection experiment — supplement to DDQN-report.md
The original DDQN benchmark uses nearest selection, assist off. We freeze each network and train a second policy for 100 layouts (910000 + 100 × seed + episode). It is a linear contextual bandit, not a second DDQN. It estimates the return for each animal from a bias, drone distance / 30, obstacle-aware gate distance / 30 and adjacent count / 4. With probability 0.3 it samples uniformly, otherwise it selects the highest estimate. It retains the target until delivery or termination. Feedback = animals delivered during pursuit − elapsed ticks / 40. Update w += 0.09 × prediction error × features. No exploration at evaluation.
Smart and NearestAssist both use BFS flight routes, a gate-progress filter and group protection. The latter reselects the nearest animal after each pulse, so the comparison includes the effect of target commitment. Same 50 test layouts, 5 seeds, 320 energy, 400 seconds. Both achieved 100% completion. Smart took 215.25 ± 1.26 seconds vs 194.64 ± 1.66. Commitment may miss nearby opportunities. The learned policy is not the fastest. Training plots describe the low-level DDQN, not the bandit. The benchmark and interactive layouts have different budgets.

AI use: ChatGPT generated the code, analysis, interface, tests and text. Team members should document their actual work before submitting. Suggested verification for RL engineers: Нуралы — compare target choices and UI, Ескендыр — transitions and obstacle handling, Асадбек — DDQN targets and statistics.
