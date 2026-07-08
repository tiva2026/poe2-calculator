# PoE2 Build Toolkit

Fan-made Path of Exile 2 toolkit with a synced build archetype catalog, rule-based Build Copilot, 7-day beginner journey, league migration notes, and DPS/defense simulator.

## Data Pipeline

Build archetypes are generated from cached source data instead of being manually written as the primary source.

- `poe2db.tw`: skill gem names, tags, tiers, and source links.
- `poe.ninja/poe2`: current league class distribution and indexed character counts.
- Generated catalog: `lib/data/generated/poe2-builds.json`.
- Cache files: `lib/data/cache/`.

Refresh data:

```bash
npm run sync:poe-data -- --force
```

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Checklist

Set environment variables from `.env.example`:

```bash
NEXT_PUBLIC_SITE_URL=https://poe2calculator.com
POE2_LEAGUE_URL=runesofaldur
POE_DATA_CACHE_TTL_MS=21600000
```

Run the full preflight:

```bash
npm run sync:poe-data -- --force
npm run verify:production
npm test
npm run lint
npm run build
```

## Notes

This is a fan-made tool and is not affiliated with Grinding Gear Games. Exact item prices, skill values, and balance details should be verified on official Path of Exile sources, poe2db.tw, and poe.ninja before spending in-game currency.
