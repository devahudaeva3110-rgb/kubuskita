export default function ChoiceList({ options, value, onChange, disabled = false, states = {} }) {
  return (
    <div className="choices" role="radiogroup">
      {options.map((opt, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          disabled={disabled}
          className={`choice ${value === i ? 'selected' : ''} ${states[i] || ''}`}
          onClick={() => onChange(i)}
        >
          <span className="choice-letter">{String.fromCharCode(65 + i)}</span>
          <span>{opt}</span>
        </button>
      ))}
    </div>
  );
}
