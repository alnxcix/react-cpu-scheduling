import {
  isValid,
  MAX_ROWS,
  MAX_VALUE,
  MIN_VALUE,
  NEW_ROW,
  pidAt,
  type Row,
} from '../rows';
import type { Field } from '../scheduler';

const LABELS: Record<Field, string> = {
  arrivalTime: 'Arrival time',
  burstTime: 'Burst time',
  priority: 'Priority',
  deadline: 'Deadline',
  period: 'Period',
};

interface Props {
  fields: Field[];
  isPeriodic: boolean;
  rows: Row[];
  onChange: (rows: Row[]) => void;
}

export const ProcessForm = ({ fields, isPeriodic, rows, onChange }: Props) => {
  const labelOf = (field: Field) =>
    isPeriodic && field === 'burstTime' ? 'Capacity' : LABELS[field];

  return (
    <>
      <table className="inputs">
        <thead>
          <tr>
            <th scope="col">ID</th>
            {fields.map((field) => (
              <th key={field} scope="col">
                {labelOf(field)}
              </th>
            ))}
            <td />
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const pid = pidAt(index);
            return (
              <tr key={pid}>
                <th scope="row">{pid}</th>
                {fields.map((field) => (
                  <td key={field}>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={MIN_VALUE[field]}
                      max={MAX_VALUE}
                      aria-label={`${pid} ${labelOf(field)}`}
                      aria-invalid={!isValid(field, row[field])}
                      value={row[field]}
                      onChange={({ target }) =>
                        onChange(
                          rows.map((other, i) =>
                            i === index
                              ? { ...other, [field]: target.value }
                              : other,
                          ),
                        )
                      }
                    />
                  </td>
                ))}
                <td>
                  <button
                    type="button"
                    className="remove"
                    aria-label={`Remove ${pid}`}
                    disabled={rows.length === 1}
                    onClick={() => onChange(rows.filter((_, i) => i !== index))}
                  >
                    ×
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="form-footer">
        <button
          type="button"
          className="button button-primary"
          disabled={rows.length === MAX_ROWS}
          onClick={() => onChange([...rows, NEW_ROW])}
        >
          Add process
        </button>
        <p>
          Whole numbers up to {MAX_VALUE}, {MAX_ROWS} processes at most.
        </p>
      </div>
    </>
  );
};
