import { describe, expect, it } from 'vitest';
import {
  type AlgorithmId,
  countPeriodicJobs,
  lcm,
  type Process,
  schedule,
} from './scheduler';

const processes = (...rows: Partial<Process>[]): Process[] =>
  rows.map((row, i) => ({
    pid: `P${i + 1}`,
    arrivalTime: 0,
    burstTime: 1,
    priority: 0,
    deadline: 1,
    period: 1,
    ...row,
  }));

const slicesOf = (id: AlgorithmId, input: Process[]) =>
  schedule(id, input).map(({ jobs }) =>
    jobs.flatMap(({ slices }) => slices.map(({ start, end }) => [start, end])),
  );

describe('lcm', () => {
  it('handles pairs that need more than two Euclid steps', () => {
    expect(lcm([5, 8])).toBe(40);
    expect(lcm([4, 6, 10])).toBe(60);
  });
});

describe('FCFS', () => {
  it('runs by arrival, idles through gaps and reports in input order', () => {
    const input = processes(
      { arrivalTime: 10, burstTime: 2 },
      { arrivalTime: 0, burstTime: 4 },
      { arrivalTime: 1, burstTime: 3 },
    );
    expect(schedule('FCFS', input)).toMatchObject([
      { pid: 'P1', startingTime: 10, turnAroundTime: 2, waitingTime: 0 },
      { pid: 'P2', startingTime: 0, turnAroundTime: 4, waitingTime: 0 },
      { pid: 'P3', startingTime: 4, turnAroundTime: 6, waitingTime: 3 },
    ]);
  });
});

describe('shortest job', () => {
  const input = processes(
    { arrivalTime: 0, burstTime: 8 },
    { arrivalTime: 1, burstTime: 4 },
    { arrivalTime: 2, burstTime: 9 },
    { arrivalTime: 3, burstTime: 5 },
  );

  it('SJF never interrupts a running process', () => {
    expect(slicesOf('SJF', input)).toEqual([
      [[0, 8]],
      [[8, 12]],
      [[17, 26]],
      [[12, 17]],
    ]);
  });

  it('SRTF switches when less work arrives', () => {
    expect(slicesOf('SRTF', input)).toEqual([
      [
        [0, 1],
        [10, 17],
      ],
      [[1, 5]],
      [[17, 26]],
      [[5, 10]],
    ]);
    expect(schedule('SRTF', input).map((r) => r.waitingTime)).toEqual([
      9, 0, 15, 2,
    ]);
  });
});

describe('priority', () => {
  const input = processes(
    { arrivalTime: 0, burstTime: 4, priority: 2 },
    { arrivalTime: 1, burstTime: 2, priority: 1 },
    { arrivalTime: 1, burstTime: 1, priority: 2 },
  );

  it('PRIO lets the running process finish', () => {
    expect(slicesOf('PRIO', input)).toEqual([[[0, 4]], [[4, 6]], [[6, 7]]]);
  });

  it('PPRIO switches to a more urgent process, and breaks ties by arrival', () => {
    expect(slicesOf('PPRIO', input)).toEqual([
      [
        [0, 1],
        [3, 6],
      ],
      [[1, 3]],
      [[6, 7]],
    ]);
  });
});

describe('EDF', () => {
  it('repeats every process across the hyperperiod', () => {
    const input = processes(
      { burstTime: 1, deadline: 4, period: 4 },
      { burstTime: 2, deadline: 6, period: 6 },
    );
    expect(slicesOf('EDF', input)).toEqual([
      [
        [0, 1],
        [4, 5],
        [8, 9],
      ],
      [
        [1, 3],
        [6, 8],
      ],
    ]);
    expect(schedule('EDF', input).map((r) => r.missedDeadlines)).toEqual([
      0, 0,
    ]);
  });

  it('finishes late jobs and reports the missed deadlines', () => {
    const [p1, p2] = schedule(
      'EDF',
      processes(
        { burstTime: 2, deadline: 2, period: 4 },
        { burstTime: 2, deadline: 3, period: 4 },
      ),
    );
    expect(p1).toMatchObject({ completionTime: 2, missedDeadlines: 0 });
    expect(p2).toMatchObject({ completionTime: 4, missedDeadlines: 1 });
  });

  it('counts jobs without building them', () => {
    expect(countPeriodicJobs(processes({ period: 4 }, { period: 6 }))).toBe(5);
  });
});
