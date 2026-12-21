# HerdWatch Pro | Autonomous livestock herding
Ravshanbekov Assadbek · Usibaliev Eskendir · Amankulov Nuraly

[Live demo after deployment](https://aset666.github.io/herdwatch-ai/) · [Methods](DDQN-report.md) · [Research results](summary.csv) · [Transfer tests](extra-summary.csv)

![Recorded DDQN simulation](mission.gif)

## Start
Extract the archive. Run **python -m http.server 8081 --bind 127.0.0.1** here, then open http://localhost:8081. No external services, npm or GPU needed. See [Russian quick guide](START-HERE.md). The original 5-animal replay uses unassisted DDQN, nearest target, seed 11. The custom modes below are not part of that recording.

## What learns?
A contextual bandit optionally selects an animal. DDQN scores four push directions with a shared 12 → 16 → 1 network. The simulator previews each action. BFS computes distances; optional assistance can route flights, restrict group response and override pushes. The battery return controller is a rule, not a learned policy. The agent sees known positions, not camera images.

## Results
Five training seeds, 180 episodes each, same 50 held-out layouts within each condition. Times include failures. Variability is the sample SD of seed means. Counts represent evaluation runs, not independent training runs. No claim of statistical significance.

| Five animals, assist OFF | Success | Seconds |
|---|---:|---:|
| Random | 0% | 320 |
| Greedy | 100% | 198.10 |
| SARSA | 99.2% | 183.76 ± 3.39 |
| Tabular Q | 98% | 191.97 ± 6.69 |
| DQN | 100% | 193.99 ± 4.09 |
| DDQN | 100% | 196.10 ± 1.62 |

SARSA updates with the next sampled action, Tabular with the maximum. Both use α=.15, γ=.85 and a compact state: clipped gate offsets plus four validity/progress codes. Same task and episode budget, different representations and numbers of updates. The Q-learning menu entry is the older transfer model; choose **Tabular** for the retrained one.

- [8,000 trials](paired.csv): four herd sizes and two assistance settings. At 20 animals without help DDQN succeeded in 100%, DQN in 97.6%. Greedy also achieved 100%. Assistance changes several mechanisms at once.
- [3,500 additional trials](trials.csv): with group response disabled DDQN took 209.06 s versus 196.10 s enabled. NoTime removes the tick penalty during training only; evaluation keeps the common reward. 196.16 vs 196.10 s provides little evidence for a time benefit.
- Terrain transfer: Forest Farm 78.8% DDQN vs 94% Greedy. Rocky Valley 87.6% vs 100%. Riverside and Green both reached 100%. Obstacle overlaps at spawn are relocated before both controllers run. This tests simulated terrain, not real farms.
- [Target experiment](benchmark.csv): with assistance, learned target selection took 215.25 s vs 194.64 s nearest. It also commits to a target, so this is not a pure selection ablation.

## Interactive sandbox
Landscape selects Classic, Green Pasture, Rocky Valley, Riverside Farm, Forest Farm, Kazakhstan Steppe (same grid, animals start farther west) or Custom. Shift-click free cells in Custom to edit obstacles. No disconnected fields. Use Field Seed to vary terrain. Save/Load in the farm editor stores animals, not terrain.

Wild adds species-dependent movement probabilities, persistent direction, proximity, stress and neighbour attraction. Every second animal of a species is marked Jr and follows the first adult while outside. This is a toy rule, not measured behaviour. Changes occur after signals. Dynamic power: move 1, signal 0.5, manual hover 0.2, station +5. Fast travels two cells for 1.8 when an assisted path allows it. Start with 100 energy and 800 seconds to see automatic docking. A poor budget can still fail. Use Classic for official results.

Train: choose DQN/DDQN, seed, episodes, gamma, rate, initial epsilon, memory and animal count. Uses the obstacle layout, not Wild or dynamic energy. Pause takes effect between episodes. Save JSON, load a trusted saved JSON with the file picker, then Fly this model. Compare evaluates the current model and built-ins on the current starting map; Research shows fixed tests. Inspect after Step to see inputs, Q, activation bars and corrections.

## Reproduce
Node 24 and Python 3.12. Run in order in a copy (replaces generated outputs):

    node train.cjs
    node research.cjs
    node study.cjs
    python assemble.py
    node verify.cjs

The last check simulates browser frames and workers in Node, not a real browser. For Pages upload index.html, benchmark.csv, paired.csv, weights.json, trials.csv and linked documents/results. The full source package is needed to reproduce training.

## Team / proposed verification
All three members should understand the full pipeline. Assadbek: compare training targets and verify CSV summaries. Eskendir: test movement, obstacles and battery transitions. Nuraly: test the interface, inspect a decision and export a comparison. These are proposed checks; record actual contributions before submission.

AI disclosure: ChatGPT generated substantial code, documentation and automated tests and ran experiments. Results describe the simulator only.
