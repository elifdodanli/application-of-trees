"use client";

type Props = { onBack: () => void; onReset: () => void; onNext: () => void; atEnd: boolean; nextLabel?: string };

export default function StepControls({ onBack, onReset, onNext, atEnd, nextLabel = "Next" }: Props) {
  return (
    <div className="btns">
      <button className="btn" onClick={onBack}>← Back</button>
      <button className="btn" onClick={onReset}>Reset</button>
      <button className="btn pri" onClick={onNext}>{atEnd ? "Done ✓" : `${nextLabel} →`}</button>
    </div>
  );
}
