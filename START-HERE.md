# HerdWatch Research | Асадбек Равшанбеков и Нуралы Аманкулов

Откройте терминал в распакованной папке: python -m http.server 8081 --bind 127.0.0.1
Адрес http://127.0.0.1:8081/ . Для обычного показа можно открыть index.html. Модели внутри страницы. На GitHub Pages нужны index.html, benchmark.csv, paired.csv, weights.json. Не публикуйте архив с личными сведениями без согласования.

## Демо на 40 секунд
Default, DDQN, Nearest, seed 11, Assist Off, Field seed 0, Standard, Rocks и Group On, 25 ticks/s. Step → Inspect: Q не вероятность. Закройте окно → Run. На исходной карте ожидается 5/5 за 210 условных секунд. Резерв: mission.gif — запись траектории в упрощённом оформлении. Для демонстрации Learned включите Assist On и сравните цели. Research → 20: покажите строки Off. Не запускайте новое обучение вместо живого показа.
Train запускает отдельный Web Worker. После обучения Fly this model или Save JSON. Custom временный. Смена страницы сбрасывает его. Через браузер можно проверить параметры, но официальный тест воспроизводится через CLI. Поле Field seed меняет камни вокруг текущей расстановки. Roaming иногда сдвигает одно животное после сигнала. Это экспериментальные режимы, они не входят в таблицы. Сохранение карты сохраняет расстановку, не настройки.

## Воспроизведение в копии папки
Node 24, Python 3.12. Без npm и pip для основного теста. Команды перезаписывают результаты.
1. node train.cjs — исходный DDQN и выбор цели (benchmark.csv и weights.json).
2. node research.cjs — парный тест (paired.csv и networks.json).
3. python assemble.py — страница и summary.csv.
4. node verify.cjs — эмуляция DOM, Run/Pause/Step, сравнение, веса на seed 11. Это не тест реального браузера.
Дополнительно node replay.cjs и python render.py (Pillow и DejaVu Sans) пересоздают GIF. Для старого Q используем сохранённые таблицы, а не новый эксперимент. Полный исходный Q-код в legacy.

## Slide 4 / paired study
Use Nearest, assist OFF. Five independent training seeds; 50 held-out layouts each. Times include failures. Mean ± sample SD of seed means. Battery = 64 × herd size, limit = 80 × size. One tick costs one unit. Different herd sizes use different budgets. Read success before speed.

Animals | DQN seconds / success | DDQN | Greedy
5 | 193.99 ± 4.09 / 100% | 196.10 ± 1.62 / 100% | 198.10 / 100%
10 | 356.12 ± 10.97 / 98.8% | 351.59 ± 2.45 / 100% | 356.24 / 100%
15 | 473.70 ± 23.70 / 98.8% | 467.71 ± 3.17 / 100% | 468.48 / 100%
20 | 555.09 ± 41.59 / 97.6% | 539.98 ± 5.56 / 100% | 537.50 / 100%

Both networks use 180 training episodes, identical hyperparameters, 12-16-1 scorer and initial seeds. Episode counts match, not necessarily updates or wall time. DQN selects and evaluates with target; DDQN selects with online and evaluates with target. Testing uses 50 layouts per size, not 8,000 independent training runs. Random and Greedy have no training. Assist is a bundle: BFS flight and group protection plus push correction for neural policies. At 20 animals DDQN changed from 539.98 to 515.36 seconds, both 100%. This does not isolate BFS. Fixed terrain and known action previews simplify learning. No significance claim. See DDQN-report.md for original settings; README-LIVE.md for target experiment.

## English A2
Assadbek: “We changed one part of learning. In DQN the target network picks and checks the action. In Double DQN the online network picks it. The target network checks it.”
Nuraly: “DQN was faster with five animals. With twenty animals, it did not finish every mission. Double DQN and Greedy finished all of them. Greedy was a little faster. We cannot say one method always wins.”
Record only personal checks you actually did. Credit AI help as described in README-LIVE.md.
