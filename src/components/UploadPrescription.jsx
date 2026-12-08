import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileSearch, FileText, LoaderCircle, ShieldCheck, UploadCloud, X } from 'lucide-react';

const extractedMedicines = [
  { name: 'Azithromycin', strength: '500 mg tablet', directions: 'Take once daily after food, only as written on the prescription.', confidence: '99%' },
  { name: 'Paracetamol', strength: '650 mg tablet', directions: 'Use only if needed and follow the prescribed interval.', confidence: '98%' },
  { name: 'Cetirizine', strength: '10 mg tablet', directions: 'Take at bedtime if prescribed; may cause drowsiness.', confidence: '97%' },
];

function formatFileSize(size) {
  return size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadPrescription({ onClose }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [error, setError] = useState('');
  const scanTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(scanTimer.current), []);

  function handleFile(file) {
    if (!file) return;

    const supportedFile = file.type.startsWith('image/') || file.type === 'application/pdf';
    if (!supportedFile) {
      setError('Choose a prescription image or PDF.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Choose a file smaller than 10 MB.');
      return;
    }

    window.clearTimeout(scanTimer.current);
    setSelectedFile(file);
    setError('');
    setHasScanned(false);
    setIsScanning(true);
    scanTimer.current = window.setTimeout(() => {
      setIsScanning(false);
      setHasScanned(true);
    }, 2000);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files[0]);
  }

  function handleFileChange(event) {
    handleFile(event.currentTarget.files[0]);
    event.currentTarget.value = '';
  }

  return (
    <div
      className="feature-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="feature-dialog upload-dialog dark:bg-gray-900/80 dark:text-gray-100 dark:border-gray-700 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="feature-dialog-heading">
          <div>
            <span className="dialog-kicker">PRESCRIPTION INTAKE</span>
            <h2 id="upload-title">Upload your prescription</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close prescription upload" autoFocus>
            <X size={19} />
          </button>
        </div>

        <p className="upload-intro">Add a clear photo or PDF and we’ll identify the medicines for your pharmacy search.</p>

        <label
          className={`upload-dropzone${isDragging ? ' upload-dropzone-active' : ''}`}
          htmlFor="prescription-file"
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <input
            id="prescription-file"
            className="visually-hidden"
            type="file"
            accept="image/*,.pdf,application/pdf"
            onChange={handleFileChange}
          />
          <span className="upload-icon"><UploadCloud size={23} /></span>
          <span className="upload-drop-title">Drop your prescription here</span>
          <span className="upload-drop-copy">or <span className="upload-browse">browse files</span> · JPG, PNG or PDF · up to 10 MB</span>
        </label>

        {error && <p className="upload-error" role="alert"><AlertCircle size={16} />{error}</p>}

        {selectedFile && (
          <>
            <div className="upload-file-row">
              <span className="upload-file-icon"><FileText size={18} /></span>
              <span className="upload-file-info"><strong>{selectedFile.name}</strong><span>{formatFileSize(selectedFile.size)}</span></span>
              {isScanning ? (
                <span className="scan-status"><LoaderCircle size={16} className="upload-spinner" />AI Scanning...</span>
              ) : hasScanned ? (
                <span className="scan-complete"><CheckCircle2 size={17} />Scanned</span>
              ) : null}
            </div>
            {isScanning && (
              <div className="ai-scan-panel" role="status">
                <span className="ai-scan-icon"><FileSearch size={21} /></span>
                <span><strong>AI Scanning...</strong><small>Reading medicine names, dosage, and instructions</small></span>
                <span className="ai-scan-line" aria-hidden="true" />
              </div>
            )}
          </>
        )}

        {hasScanned && (
          <div className="extracted-results ai-analysis-report" aria-live="polite">
            <div className="analysis-report-heading">
              <div><span className="extracted-heading-icon"><FileSearch size={17} /></span><span><strong>AI Analysis Report</strong><small>MOCK OCR · VERIFY BEFORE USE</small></span></div>
              <span className="confidence-score"><strong>98%</strong><small>AI confidence</small></span>
            </div>
            <div className="extracted-heading"><span>Detected medicines &amp; instructions</span><span>3 ITEMS</span></div>
            {extractedMedicines.map((medicine) => (
              <div className="extracted-medicine" key={medicine.name}>
                <div className="extracted-medicine-detail">
                  <strong>{medicine.name}</strong>
                  <span className="medicine-strength">{medicine.strength}</span>
                  <span>{medicine.directions}</span>
                </div>
                <span className="medicine-confidence" aria-label={`${medicine.confidence} extraction confidence`}>{medicine.confidence}</span>
              </div>
            ))}
            <p className="analysis-warning"><AlertCircle size={15} />Mock extraction only. AI may misread prescriptions; confirm every medicine and instruction with a licensed pharmacist.</p>
          </div>
        )}

        <p className="medical-disclaimer"><ShieldCheck size={18} />Medicine availability and prescription information must be verified by a licensed pharmacist.</p>
      </section>
    </div>
  );
}