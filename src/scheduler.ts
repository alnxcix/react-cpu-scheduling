export type Field =
  'arrivalTime' | 'burstTime' | 'priority' | 'deadline' | 'period';

export type Process = { pid: string } & Record<Field, number>;

/** One unit of work. Periodic (EDF) processes release several. */
interface Job {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  /** Absolute time, unlike `Process.deadline`, which is relative to arrival. */
  deadline: number;
}

export interface JobResult extends Job {
  slices: { start: number; end: number }[];
  completionTime: number;
}

export interface ProcessResult {
  pid: string;
  jobs: JobResult[];
  startingTime: number;
  completionTime: number;
  /** Averaged over the jobs when there is more than one. */
  turnAroundTime: number;
  waitingTime: number;
  missedDeadlines: number;
}

interface Pending {
  job: Job;
  remaining: number;
  slices: JobResult['slices'];
}

type Compare = (a: Pending, b: Pending) => number;

interface Algorithm {
  name: string;
  description: string;
  fields: Field[];
  preemptive: boolean;
  /** Picks who runs next. Remaining ties go to the process listed first. */
  compare: Compare;
}

const byArrival: Compare = (a, b) => a.job.arrivalTime - b.job.arrivalTime;
const byRemaining: Compare = (a, b) =>
  a.remaining - b.remaining || byArrival(a, b);
const byPriority: Compare = (a, b) =>
  a.job.priority - b.job.priority || byArrival(a, b);

export const ALGORITHMS = {
  FCFS: {
    name: 'First-Come First-Serve',
    description: 'Runs processes to completion in the order they arrive.',
    fields: ['arrivalTime', 'burstTime'],
    preemptive: false,
    compare: byArrival,
  },
  SJF: {
    name: 'Shortest Job First',
    description: 'Runs the shortest waiting process to completion.',
    fields: ['arrivalTime', 'burstTime'],
    preemptive: false,
    compare: byRemaining,
  },
  SRTF: {
    name: 'Shortest Remaining Time First',
    description: 'Switches whenever a process with less work left arrives.',
    fields: ['arrivalTime', 'burstTime'],
    preemptive: true,
    compare: byRemaining,
  },
  PRIO: {
    name: 'Priority',
    description:
      'Runs the lowest priority number to completion. 0 is the most urgent.',
    fields: ['arrivalTime', 'burstTime', 'priority'],
    preemptive: false,
    compare: byPriority,
  },
  PPRIO: {
    name: 'Preemptive Priority',
    description:
      'Switches whenever a lower priority number arrives. 0 is the most urgent.',
    fields: ['arrivalTime', 'burstTime', 'priority'],
    preemptive: true,
    compare: byPriority,
  },
  EDF: {
    name: 'Earliest Deadline First',
    description:
      'Repeats each process every period and always runs the closest deadline.',
    fields: ['burstTime', 'deadline', 'period'],
    preemptive: true,
    compare: (a, b) => a.job.deadline - b.job.deadline,
  },
} satisfies Record<string, Algorithm>;

export type AlgorithmId = keyof typeof ALGORITHMS;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export const lcm = (numbers: number[]) =>
  numbers.reduce((a, b) => (a / gcd(a, b)) * b, 1);

export const average = (numbers: number[]) =>
  numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

/** EDF job counts explode when periods share no factors, e.g. 97, 89 and 83. */
export const MAX_JOBS = 500;

export const countPeriodicJobs = (processes: Process[]) => {
  const hyperperiod = lcm(processes.map(({ period }) => period));
  return processes.reduce((sum, { period }) => sum + hyperperiod / period, 0);
};

/** Every job released before the schedule repeats itself. */
const releasePeriodicJobs = (processes: Process[]): Job[] => {
  const hyperperiod = lcm(processes.map(({ period }) => period));
  return processes.flatMap((process) =>
    Array.from({ length: hyperperiod / process.period }, (_, i) => {
      const arrivalTime = i * process.period;
      return {
        ...process,
        arrivalTime,
        deadline: arrivalTime + process.deadline,
      };
    }),
  );
};

/** Jumps from one scheduling decision to the next instead of ticking. */
const simulate = (
  jobs: Job[],
  { compare, preemptive }: Algorithm,
): JobResult[] => {
  const all: Pending[] = jobs.map((job) => ({
    job,
    remaining: job.burstTime,
    slices: [],
  }));
  let unfinished = all;
  let time = 0;

  while (unfinished.length > 0) {
    const now = time;
    const ready = unfinished.filter(({ job }) => job.arrivalTime <= now);
    const nextArrival = Math.min(
      ...unfinished.map(({ job }) => job.arrivalTime).filter((t) => t > now),
    );
    if (ready.length === 0) {
      time = nextArrival;
      continue;
    }

    const current = ready.reduce((best, candidate) =>
      compare(candidate, best) < 0 ? candidate : best,
    );
    const done = now + current.remaining;
    time = preemptive ? Math.min(done, nextArrival) : done;
    current.remaining -= time - now;

    const previous = current.slices.at(-1);
    if (previous?.end === now) previous.end = time;
    else current.slices.push({ start: now, end: time });

    unfinished = unfinished.filter(({ remaining }) => remaining > 0);
  }

  return all.map(({ job, slices }) => ({
    ...job,
    slices,
    completionTime: slices.at(-1)?.end ?? job.arrivalTime,
  }));
};

/** Expects whole numbers, with burst times and periods of at least 1. */
export const schedule = (
  id: AlgorithmId,
  processes: Process[],
): ProcessResult[] => {
  const jobs =
    id === 'EDF'
      ? releasePeriodicJobs(processes)
      : processes.map((process) => ({
          ...process,
          deadline: Number.POSITIVE_INFINITY,
        }));
  const results = simulate(jobs, ALGORITHMS[id]);

  return processes.map(({ pid }) => {
    const own = results.filter((job) => job.pid === pid);
    const turnAroundTime = average(
      own.map((job) => job.completionTime - job.arrivalTime),
    );
    return {
      pid,
      jobs: own,
      startingTime: Math.min(
        ...own.flatMap((job) => job.slices.map(({ start }) => start)),
      ),
      completionTime: Math.max(...own.map((job) => job.completionTime)),
      turnAroundTime,
      waitingTime: turnAroundTime - average(own.map((job) => job.burstTime)),
      missedDeadlines: own.filter((job) => job.completionTime > job.deadline)
        .length,
    };
  });
};
