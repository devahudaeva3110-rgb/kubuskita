/** Daftar langkah yang selalu tampak (T-03): ✔ selesai · ● aktif · ○ berikutnya. */
export default function StepChecklist({ steps, currentIndex, doneSteps }) {
  const doneMap = Object.fromEntries((doneSteps || []).map((d) => [d.key, d.display]));
  return (
    <ol className="checklist" aria-label="Langkah penyelesaian">
      {steps.map((step, i) => {
        const state = i < currentIndex ? 'done' : i === currentIndex ? 'active' : 'todo';
        return (
          <li key={step.key} className={`checklist-item ${state}`} aria-current={state === 'active' ? 'step' : undefined}>
            <span className="checklist-mark" aria-hidden="true">
              {state === 'done' ? '✔' : state === 'active' ? '●' : '○'}
            </span>
            <span className="checklist-label">{step.label}</span>
            {state === 'done' && doneMap[step.key] && <span className="checklist-value">{doneMap[step.key]}</span>}
          </li>
        );
      })}
    </ol>
  );
}
