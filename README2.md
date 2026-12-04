# GoalAngle Lab — Monte Carlo Simulation

Standalone C++17 experiment. No ESP32 or external libraries required.

## Run

```sh
g++ -std=c++17 -O2 MonteCarlo.cpp -o monte_carlo
./monte_carlo 1000000 42
```
On Windows use `monte_carlo.exe 1000000 42` (PowerShell: `./monte_carlo.exe`).

The first argument is the total simulation budget, rounded down to a multiple of nine. The second is the random seed. Each of nine strategies (0–4 m, increments of 0.5 m) receives identical randomly sampled shots. Results are written to `results.csv` in the working directory. The reported interval is an approximate marginal 95% binomial interval half-width, not a paired comparison or proof of optimality.

## Model

Ground-level shots, 7.32 m goal, effective collision radius 1.01 m including ball radius. Shooter depth 5.5–11 m, lateral position ±2 m, target ±4.2 m, speed 12–30 m/s, reaction delay 0.15–0.35 s. Goalkeeper starts at the specified advance toward the shooter and then moves laterally at up to 4 m/s toward a noisy estimate of the interception point. Swept collision detection uses 10 ms steps. Saves take precedence over misses when intercepted. No height, spin, posts, or real player calibration. The keeper's prediction is deliberately simplified; results are illustrative, not tactical evidence.

Copy this folder into the repository root alongside `embedded/` and the web files.
