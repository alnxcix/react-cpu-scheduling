import { average, type ProcessResult } from '../scheduler';

interface Props {
  results: ProcessResult[];
  isPeriodic: boolean;
}

const round = (value: number) => Number(value.toFixed(2));

export const ResultsTable = ({ results, isPeriodic }: Props) => (
  <div className="scroller">
    <table className="outputs">
      <thead>
        <tr>
          <th scope="col">ID</th>
          <th scope="col">Start</th>
          <th scope="col">Completion</th>
          <th scope="col">{isPeriodic && 'Avg. '}Turnaround</th>
          <th scope="col">{isPeriodic && 'Avg. '}Waiting</th>
          {isPeriodic && <th scope="col">Missed deadlines</th>}
        </tr>
      </thead>
      <tbody>
        {results.map((result) => (
          <tr key={result.pid}>
            <th scope="row">{result.pid}</th>
            <td>{result.startingTime}</td>
            <td>{result.completionTime}</td>
            <td>{round(result.turnAroundTime)}</td>
            <td>{round(result.waitingTime)}</td>
            {isPeriodic && (
              <td>
                {result.missedDeadlines} of {result.jobs.length}
              </td>
            )}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colSpan={3}>
            Average
          </th>
          <td>{average(results.map((r) => r.turnAroundTime)).toFixed(2)}</td>
          <td>{average(results.map((r) => r.waitingTime)).toFixed(2)}</td>
          {isPeriodic && <td />}
        </tr>
      </tfoot>
    </table>
  </div>
);
