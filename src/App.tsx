import { useState } from 'react';
import { AlgorithmPicker } from './components/AlgorithmPicker';
import { ProcessForm } from './components/ProcessForm';
import { ResultsTable } from './components/ResultsTable';
import { Timeline } from './components/Timeline';
import { isValid, type Row, SAMPLE_ROWS, toProcess } from './rows';
import {
  ALGORITHMS,
  type AlgorithmId,
  countPeriodicJobs,
  MAX_JOBS,
  schedule,
} from './scheduler';

const findProblem = (algorithm: AlgorithmId, rows: Row[]) => {
  const { fields } = ALGORITHMS[algorithm];
  if (!rows.every((row) => fields.every((field) => isValid(field, row[field]))))
    return 'Fix the highlighted fields to see the schedule.';
  if (algorithm === 'EDF' && countPeriodicJobs(rows.map(toProcess)) > MAX_JOBS)
    return 'These periods take too long to repeat. Try periods that share factors, such as 5, 10 and 20.';
  return null;
};

export const App = () => {
  const [algorithm, setAlgorithm] = useState<AlgorithmId>('FCFS');
  const [rows, setRows] = useState(SAMPLE_ROWS);

  const problem = findProblem(algorithm, rows);
  const results = problem ? [] : schedule(algorithm, rows.map(toProcess));

  const startOver = () => {
    setAlgorithm('FCFS');
    setRows(SAMPLE_ROWS);
  };

  return (
    <main className="layout">
      <header className="hero">
        <div className="hero-body">
          <h1>CPU Scheduling</h1>
          <img src="./favicon.svg" alt="" className="hero-icon" />
        </div>
        <p className="hero-tagline">Who gets the processor next?</p>
      </header>

      <AlgorithmPicker value={algorithm} onChange={setAlgorithm} />

      <section className="window" aria-labelledby="processes-title">
        <div className="window-bar">
          <h2 id="processes-title">Processes</h2>
          <button type="button" className="button" onClick={startOver}>
            Start over
          </button>
        </div>
        <ProcessForm
          fields={ALGORITHMS[algorithm].fields}
          isPeriodic={algorithm === 'EDF'}
          rows={rows}
          onChange={setRows}
        />
      </section>

      <section className="window results" aria-labelledby="results-title">
        <div className="window-bar">
          <h2 id="results-title">Results</h2>
        </div>
        {/* Always mounted, so screen readers announce the message. */}
        <p role="status" className="problem">
          {problem}
        </p>
        {!problem && (
          <>
            <Timeline results={results} />
            <ResultsTable results={results} isPeriodic={algorithm === 'EDF'} />
          </>
        )}
      </section>
    </main>
  );
};
