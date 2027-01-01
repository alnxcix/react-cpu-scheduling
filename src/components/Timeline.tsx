import type { ProcessResult } from '../scheduler';

/** Smallest 1, 2, 5 or 10 × 10ⁿ step that needs at most 12 ticks. */
const tickStep = (end: number) => {
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(end / 12)));
  return (
    magnitude * ([1, 2, 5].find((step) => step * magnitude * 12 >= end) ?? 10)
  );
};

export const Timeline = ({ results }: { results: ProcessResult[] }) => {
  const end = Math.max(...results.map(({ completionTime }) => completionTime));
  const step = tickStep(end);
  const ticks = Array.from(
    { length: Math.floor(end / step) + 1 },
    (_, i) => i * step,
  );
  const sliceCount = results
    .flatMap(({ jobs }) => jobs)
    .reduce((sum, { slices }) => sum + slices.length, 0);
  const anyLate = results.some(({ missedDeadlines }) => missedDeadlines > 0);
  const place = (from: number, to: number) => ({
    left: `${(from / end) * 100}%`,
    width: `${((to - from) / end) * 100}%`,
  });

  return (
    <figure className="timeline">
      <figcaption className="legend">
        <span>
          <i className="bar running" /> Running
        </span>
        <span>
          <i className="bar waiting" /> Waiting
        </span>
        {anyLate && (
          <span>
            <i className="bar running late" /> Running, misses its deadline
          </span>
        )}
      </figcaption>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need focus to scroll */}
      <section className="scroller" aria-label="Timeline" tabIndex={0}>
        <div className="lanes" style={{ minWidth: sliceCount * 24 }}>
          {results.map(({ pid, jobs }) => (
            <div key={pid} className="lane">
              <span className="lane-label">{pid}</span>
              <div className="track">
                {jobs.map((job) => (
                  <div key={job.arrivalTime}>
                    <div
                      className="bar waiting"
                      style={place(job.arrivalTime, job.completionTime)}
                      title={`${pid} arrived at ${job.arrivalTime}, finished at ${job.completionTime}`}
                    />
                    {job.slices.map((slice) => (
                      <div
                        key={slice.start}
                        className={`bar running ${job.completionTime > job.deadline ? 'late' : ''}`}
                        style={place(slice.start, slice.end)}
                        title={`${pid} ran from ${slice.start} to ${slice.end}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="lane axis" aria-hidden="true">
            <span className="lane-label" />
            <div className="track">
              {ticks.map((tick) => (
                <span key={tick} style={{ left: `${(tick / end) * 100}%` }}>
                  {tick}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </figure>
  );
};
