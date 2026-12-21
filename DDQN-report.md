# HerdWatch: learned push selection

A drone must return livestock to a gate. A fixed scheduler selects the nearest animal by Manhattan distance. The decision affects future positioning and costs, making this a sequential control task. The drone flies above rocks to the opposite side of the target, then signals east, west, south or north. A signal moves the target and its orthogonal neighbours in parallel unless blocked. Animals can overlap. Each flight cell or pulse costs one tick and one battery unit. All home, empty battery or timeout ends a mission.

The network scores each candidate with shared weights (12 inputs, 16 ReLU units, linear scalar). Inputs: bias, predicted change in summed shortest-path distance, deliveries, blocked count, target movement flag, approach cost, energy, group size moved, dx, dy and relative gate offsets. These are engineered preview features from known physics, not raw camera data. A BFS distance map is provided to both DDQN and Greedy. Reward: summed distance reduction +12 per delivery −2 per blocked animal −0.05 per tick −5 on incomplete termination.

Double DQN: y = reward + 0.85 Q_target(next, argmax Q_online(next)); terminal y = reward. Discount per macro-action. Replay capacity 5000, eight sequential random Huber-gradient steps every four decisions, SGD rate 0.002, target copy every 300 decisions. Epsilon max(0.04,0.8−episode/160). CPU JavaScript, no PyTorch. Training: 180 five-animal missions per seed (11,22,33,44,55), map IDs below 900000. Evaluation uses frozen policies on identical 50 maps 1000000–1000049, 320 battery / 400 ticks. Random samples directions; Greedy minimizes target path distance, east-first ties. Legacy Q tables trained without obstacles are a transfer test, not equal-budget retraining.

| Method | Success % | Seconds including failures | Home /5 |
|---|---:|---:|---:|
| DDQN |100 ± 0|196.10 ± 1.62|5|
| Greedy |100 ± 0|198.10 ± 0|5|
| Legacy Q |30.4 ± 11.44|277.91 ± 16.79|2.68|
| Random |0|320 ± 0|0.06|

Mean ± sample SD across seed averages. Deterministic Greedy repeats the same evaluation maps. DDQN saved about 1% on average; no claim of statistical superiority. Fixed terrain, simplified group motion, constant battery drain and perfect one-step previews limit generalisation. Battery duplicates a shorter time budget. Future work: variable terrain, energy-dependent speed and real tracking.
