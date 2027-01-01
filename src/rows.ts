import type { Field, Process } from './scheduler';

/** Raw input text, so a field can be empty while someone is typing. */
export type Row = Record<Field, string>;

export const MAX_ROWS = 9;
export const MAX_VALUE = 9999;
export const MIN_VALUE: Record<Field, number> = {
  arrivalTime: 0,
  burstTime: 1,
  priority: 0,
  deadline: 1,
  period: 1,
};

const row = (
  arrivalTime: string,
  burstTime: string,
  priority: string,
  deadline: string,
  period: string,
): Row => ({ arrivalTime, burstTime, priority, deadline, period });

export const NEW_ROW = row('0', '1', '1', '20', '20');
export const SAMPLE_ROWS = [
  row('0', '5', '3', '20', '20'),
  row('1', '3', '1', '10', '10'),
  row('2', '8', '4', '40', '40'),
  row('3', '2', '2', '10', '10'),
];

export const pidAt = (index: number) => `P${index + 1}`;

export const isValid = (field: Field, text: string) => {
  const value = Number(text);
  return (
    text.trim() !== '' &&
    Number.isInteger(value) &&
    value >= MIN_VALUE[field] &&
    value <= MAX_VALUE
  );
};

export const toProcess = (values: Row, index: number): Process => ({
  pid: pidAt(index),
  arrivalTime: Number(values.arrivalTime),
  burstTime: Number(values.burstTime),
  priority: Number(values.priority),
  deadline: Number(values.deadline),
  period: Number(values.period),
});
