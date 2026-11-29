# Measuring FPS (human-run only)

This site publishes no invented measurements. Add rows only from your own test runs.

## Repeatable method

1. Pick one game scene or benchmark sequence and use it every time.
2. Record at the same resolution and preset, with the same GPU, CPU, RAM and driver.
3. Run it three times; record the average FPS and the 1% low FPS (or average of the three 1% lows).
4. Record the tool, driver version, operating system and the date in `YYYY-MM-DD`.
5. Save a screenshot of the settings used. Keep it next to your CSV, not in the repo.
6. Tools: MangoHud on Linux; PresentMon or CapFrameX on Windows.

## CSV format

One row per measurement, with this header (extra columns are ignored):

```csv
game,gpu,cpu,ramGb,resolution,preset,avgFps,onePercentLowFps,tool,driver,os,date
cyberpunk-2077,rtx-4070,ryzen-7-7600x,16,1080p,high,74,61,PresentMon,551.23,windows,2026-11-29
```

The example above is a **format illustration**, not a measurement. Do not copy it into `src/data/measured.json`.

`game`, `gpu` and `cpu` are the ids used in `src/data/games.json`, `gpus.json` and `cpus.json`.

## Importing

```sh
npm run import:measured -- path/to/your-measurements.csv
```

The importer overwrites `src/data/measured.json` with your rows and runs `npm run validate:measured`. It never invents, estimates or fills in missing values. If validation fails, fix the CSV and re-run.

Generated pages show a "Measured {date} with {tool}" label beside matching estimates, plus the percentage difference, only where a row actually exists.
