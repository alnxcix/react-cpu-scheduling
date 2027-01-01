import { ALGORITHMS, type AlgorithmId } from '../scheduler';

interface Props {
  value: AlgorithmId;
  onChange: (value: AlgorithmId) => void;
}

export const AlgorithmPicker = ({ value, onChange }: Props) => (
  <fieldset className="picker">
    <legend>Algorithm</legend>
    <div className="tiles">
      {(Object.keys(ALGORITHMS) as AlgorithmId[]).map((id) => (
        <label key={id} className="tile">
          <input
            type="radio"
            name="algorithm"
            checked={id === value}
            onChange={() => onChange(id)}
          />
          {ALGORITHMS[id].name}
        </label>
      ))}
    </div>
    <p className="description">{ALGORITHMS[value].description}</p>
  </fieldset>
);
