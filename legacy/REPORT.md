# HerdWatch • Can a learned push direction save time?

A drone must bring five simulated animals into a pen. A push changes the approach needed for the next push, so a sequence of decisions matters. We test whether a small learned controller can improve on a fixed route. No photographs or real animal data are used.

## Division of control

At each decision the autopilot picks the nearest animal by Manhattan distance (fixed list order breaks ties). The policy selects east, west, south or north. For an east push the drone flies one cell west of the animal, then signals it to move one cell east. Transit is silent, horizontal first then vertical. A cell is one simulated metre. Each flight cell and each pulse take one second. Animals can share cells. Only the selected animal responds. Entering (18,7) removes it from play; other exits from x=1…17, y=1…13 fail. Finish after five deliveries or 400 seconds.

The simulator knows all positions and time. The learner only sees horizontal distance to the gate capped at 2 and signed vertical difference clipped to [-2,2]. This compact observation aliases different situations; it is not a complete Markov state. No animal recognition is learned.

## Learning

Start Q at zero. Explore with probability max(0.03, 0.7 × (1 − episode/250)), otherwise choose the largest Q (east first on ties). Reward: −0.05 per second, plus distance reduction on normal moves, −2 for blocked pushes or +12 for delivery. Update Q ← Q + 0.15 × (reward + 0.92 max Q(next) − Q). No future term on delivery or timeout. A local update follows the pushed animal even if the scheduler later switches targets. Discount is per decision. This is a local controller, not an optimizer of the entire herd route.

## Experiment and results

300 missions per training seed (11,22,33,44,55); training layouts below 1000000. Frozen greedy evaluation on the same 50 unseen layouts 1000000–1000049 for every method. Random chooses uniform pushes. Greedy pushes east until x=17, aligns vertically and enters the gate. All share autopilot and time budget. Values are means ± sample SD of five seed averages; deterministic Greedy repeats the same maps, so zero SD does not mean identical map times.

|Policy|Returned /5|Success %|Ticks incl. failures|Meters|Blocked|Reward|
|---|---|---|---|---|---|---|
|Random|0.06 ± 0.02|0.00 ± 0.00|400.00 ± 0.00|283.14 ± 0.25|5.25 ± 0.76|-31.13 ± 1.69|
|Greedy|5.00 ± 0.00|100.00 ± 0.00|190.14 ± 0.00|125.32 ± 0.00|0.00 ± 0.00|110.31 ± 0.00|
|Q|5.00 ± 0.00|100.00 ± 0.00|184.09 ± 3.34|119.27 ± 3.34|0.00 ± 0.00|110.62 ± 0.17|

Both purposeful methods completed every test mission. Q saved 6.05 simulated seconds on average (about 3.2%). Both used the same average number of pushes; the difference came from flight distance. This is descriptive, not proof of superiority. Random times are capped failures. Reward shaping favors progress; time and completion are the primary outcomes.

## Limits

Fixed gate, one animal per species, no interior obstacles, battery model, sensing errors or flock dynamics. A stronger comparison would choose push order to minimize repositioning. Next: include drone offset and remaining time in state, vary gates and herd size, then test group dynamics. This is not flight software.
