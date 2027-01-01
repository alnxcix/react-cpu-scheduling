import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { App } from './App';

afterEach(cleanup);

const fill = async (label: string, value: string) => {
  const input = screen.getByLabelText(label);
  await userEvent.clear(input);
  await userEvent.type(input, value);
};

it('asks for a fix instead of scheduling a blank field', async () => {
  render(<App />);
  await userEvent.click(screen.getByLabelText('Shortest Job First'));
  await userEvent.clear(screen.getByLabelText('P1 Arrival time'));

  expect(screen.getByRole('status').textContent).toMatch(/highlighted/);
  expect(screen.queryByText('Turnaround')).toBeNull();

  await fill('P1 Arrival time', '0');
  expect(screen.getByRole('status').textContent).toBe('');
  expect(screen.getByText('Turnaround')).toBeTruthy();
});

it('refuses periods that would generate a huge EDF schedule', async () => {
  render(<App />);
  await userEvent.click(screen.getByLabelText('Earliest Deadline First'));
  await fill('P1 Period', '9973');
  await fill('P2 Period', '9967');

  expect(screen.getByRole('status').textContent).toMatch(/too long/);
});

it('adds, removes and resets processes', async () => {
  render(<App />);
  await userEvent.click(screen.getByText('Add process'));
  expect(screen.getByLabelText('P5 Burst time')).toBeTruthy();

  await userEvent.click(screen.getByLabelText('Remove P1'));
  expect(screen.queryByLabelText('P5 Burst time')).toBeNull();
  expect(screen.getByLabelText<HTMLInputElement>('P1 Burst time').value).toBe(
    '3',
  );

  await userEvent.click(screen.getByText('Start over'));
  expect(screen.getByLabelText<HTMLInputElement>('P1 Burst time').value).toBe(
    '5',
  );
});
