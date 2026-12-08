import { useState } from 'react';
import { AlertTriangle, ArrowRight, HeartPulse, ShieldCheck, Sparkles, X } from 'lucide-react';

const symptomGuidance = {
  cold: {
    label: 'Cough & cold',
    summary: 'For mild cold symptoms, these non-prescription options may be worth discussing with a pharmacist.',
    options: [
      { name: 'Saline nasal spray', detail: 'Non-medicated support for a blocked nose.' },
      { name: 'Throat lozenges', detail: 'May soothe a scratchy or irritated throat.' },
      { name: 'Paracetamol', detail: 'May help with aches or fever when appropriate for you.' },
    ],
  },
  headache: {
    label: 'Headache',
    summary: 'For a mild, occasional headache, a pharmacist can help check suitable non-prescription options.',
    options: [
      { name: 'Paracetamol', detail: 'Check the pack directions and avoid duplicate ingredients.' },
      { name: 'Ibuprofen', detail: 'Not suitable for everyone; ask a pharmacist before use.' },
      { name: 'Oral rehydration fluids', detail: 'Consider fluids if dehydration may be a factor.' },
    ],
  },
  allergy: {
    label: 'Seasonal allergies',
    summary: 'For mild allergy symptoms, ask a pharmacist which non-prescription option fits your health history.',
    options: [
      { name: 'Cetirizine', detail: 'An antihistamine option; it may cause drowsiness.' },
      { name: 'Loratadine', detail: 'An antihistamine option; check suitability and pack directions.' },
      { name: 'Saline nasal spray', detail: 'Non-medicated support for nasal irritation.' },
    ],
  },
};

export default function SymptomChecker({ location, onClose }) {
  const [selectedSymptom, setSelectedSymptom] = useState('cold');
  const guidance = symptomGuidance[selectedSymptom];

  return (
    <div
      className="feature-backdrop symptom-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="feature-dialog symptom-dialog dark:bg-gray-900/80 dark:text-gray-100 dark:border-gray-700 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="symptom-title">
        <div className="feature-dialog-heading">
          <div>
            <span className="dialog-kicker">MEDSHARE AI · DEMO ASSISTANT</span>
            <h2 id="symptom-title">AI Symptom Checker</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close symptom checker" autoFocus>
            <X size={19} />
          </button>
        </div>

        <div className="symptom-location"><HeartPulse size={15} /> Exploring general OTC options near <strong>{location}</strong></div>
        <p className="symptom-prompt">What are you looking for help with?</p>
        <div className="symptom-options" role="group" aria-label="Choose a common symptom">
          {Object.entries(symptomGuidance).map(([key, option]) => (
            <button
              className={`symptom-choice${selectedSymptom === key ? ' symptom-choice-active' : ''}`}
              type="button"
              key={key}
              aria-pressed={selectedSymptom === key}
              onClick={() => setSelectedSymptom(key)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="symptom-result-heading">
          <span className="symptom-sparkle"><Sparkles size={16} /></span>
          <div><strong>AI suggestions</strong><small>{guidance.summary}</small></div>
        </div>
        <div className="symptom-recommendations" aria-live="polite">
          {guidance.options.map((option) => (
            <article className="symptom-recommendation" key={option.name}>
              <span><strong>{option.name}</strong><small>{option.detail}</small></span>
              <ArrowRight size={15} aria-hidden="true" />
            </article>
          ))}
        </div>

        <p className="symptom-safety-note"><AlertTriangle size={17} />Demo guidance only, not a diagnosis. Check medicine labels and consult a licensed pharmacist, especially for children, pregnancy, existing conditions, or other medicines. Seek urgent care for severe or worsening symptoms.</p>
        <p className="symptom-footer-note"><ShieldCheck size={15} />Never start, stop, or combine medicines based only on an AI suggestion.</p>
      </section>
    </div>
  );
}
