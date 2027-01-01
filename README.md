# CPU Scheduling

Compare CPU scheduling algorithms on your own set of processes. Results and the
timeline update as you type.

Supported: First-Come First-Serve, Shortest Job First, Shortest Remaining Time
First, Priority (preemptive and not) and Earliest Deadline First.

## Development

Needs Node 20.19+ or 22.13+.

```sh
npm install
npm run dev     # start the app
npm test        # run the tests
npm run check   # lint and format with Biome
npm run build   # type-check and build into build/
```

`src/scheduler.ts` holds all the scheduling logic. To add an algorithm that only
needs a different ordering, add an entry to `ALGORITHMS`.

## Deployment

GitHub Pages serves the `build` branch. Run `npm run build` on `main`, then push
the contents of `build/` to that branch.

The original JavaScript version is kept on the `v1` branch.
