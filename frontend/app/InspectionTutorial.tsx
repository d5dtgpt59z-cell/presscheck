import { useEffect, useId, useRef, useState } from "react";

const steps = [
  {
    title: "Add your artwork",
    description: "Choose the approved master and the proof you want to check. For a multi-page PDF, select the matching pages in each file.",
  },
  {
    title: "Run the check",
    description: "Select Run Check to compare the two files. Open Check settings if your job needs a different tolerance, trim, or inspection test.",
  },
  {
    title: "Review the findings",
    description: "Select a finding to locate it in the preview. Use Overlay or Heatmap to see changes, then download the report.",
  },
];

export default function InspectionTutorial({
  canTryExample,
  onClose,
  onTryExample,
}: {
  canTryExample: boolean;
  onClose: () => void;
  onTryExample: () => void;
}) {
  const [step, setStep] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleID = useId();
  const descriptionID = useId();
  const last = step === steps.length - 1;

  useEffect(() => {
    const modal = dialog.current;
    if (modal && !modal.open) modal.showModal();
  }, []);
  useEffect(() => { heading.current?.focus(); }, [step]);

  const close = () => dialog.current?.close();

  return (
    <dialog className="inspection-tutorial" ref={dialog}
      aria-labelledby={titleID} aria-describedby={descriptionID} onClose={onClose}>
      <div className="tutorial-header">
        <span>Step {step + 1} of {steps.length}</span>
        <button type="button" className="tutorial-secondary" onClick={close}>Close tutorial</button>
      </div>
      <h2 id={titleID} ref={heading} tabIndex={-1}>{steps[step].title}</h2>
      <p id={descriptionID}>{steps[step].description}</p>
      {last && !canTryExample && <p>Continue with your current files and settings.</p>}
      <div className="tutorial-actions">
        {step > 0 && (
          <button type="button" className="tutorial-secondary" onClick={() => setStep(step - 1)}>Back</button>
        )}
        {!last ? (
          <button type="button" className="start" onClick={() => setStep(step + 1)}>Next</button>
        ) : canTryExample ? (
          <button type="button" className="start" onClick={() => { close(); onTryExample(); }}>Try Example</button>
        ) : (
          <button type="button" className="start" onClick={close}>Done</button>
        )}
      </div>
    </dialog>
  );
}
