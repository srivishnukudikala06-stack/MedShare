import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Clock3, FileUp, HeartPulse, MapPin, Search, ShieldCheck, Siren, Sparkles, X } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import EmergencyModal from './components/EmergencyModal.jsx';
import PharmacyDashboard from './components/PharmacyDashboard.jsx';
import PharmacyCard from './components/PharmacyCard.jsx';
import RequestTracking from './components/RequestTracking.jsx';
import SymptomChecker from './components/SymptomChecker.jsx';
import UploadPrescription from './components/UploadPrescription.jsx';
import { pharmacies } from './mockData/pharmacies.js';

const defaultLocation = 'Palvancha, Telangana';
const genericSubstitutions = [
  { terms: ['paracetamol', 'acetaminophen', 'crocin', 'dolo', 'calpol', 'tylenol', 'panadol'], name: 'Paracetamol 500 mg' },
  { terms: ['ibuprofen', 'brufen', 'advil'], name: 'Ibuprofen 400 mg' },
  { terms: ['cetirizine', 'zyrtec'], name: 'Cetirizine 10 mg' },
];

function getGenericSuggestion(query) {
  const normalizedQuery = query.toLowerCase();
  const match = genericSubstitutions.find(({ terms }) => terms.some((term) => normalizedQuery.includes(term)));
  return match ? `Generic ${match.name}` : `Generic equivalent for ${query}`;
}

export default function App() {
  const [currentView, setCurrentView] = useState('user');
  const [currentLocation, setCurrentLocation] = useState(defaultLocation);
  const [isDark, setIsDark] = useState(() => window.localStorage.getItem('medshare-theme') === 'dark');
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedRadius, setSelectedRadius] = useState(5);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState(null);
  const [showPrescriptionUpload, setShowPrescriptionUpload] = useState(false);
  const [showSymptomChecker, setShowSymptomChecker] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [orderNotice, setOrderNotice] = useState('');
  const selectedPharmacy = pharmacies.find((pharmacy) => pharmacy.id === selectedPharmacyId);

  useEffect(() => {
    if (!orderNotice) return undefined;
    const noticeTimer = window.setTimeout(() => setOrderNotice(''), 4500);
    return () => window.clearTimeout(noticeTimer);
  }, [orderNotice]);
  useEffect(() => {
    window.localStorage.setItem('medshare-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    if (!showPrescriptionUpload && !selectedPharmacyId && !showSymptomChecker && !showEmergencyModal) return undefined;

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setShowPrescriptionUpload(false);
        setShowSymptomChecker(false);
        setShowEmergencyModal(false);
        setSelectedPharmacyId(null);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [showPrescriptionUpload, selectedPharmacyId, showSymptomChecker, showEmergencyModal]);

  const filteredPharmacies = pharmacies.filter((pharmacy) => {
    const query = activeSearch.trim().toLowerCase();
    const withinSelectedRadius = pharmacy.distance <= selectedRadius;
    const matchesInventory = !query || pharmacy.inventory.some((medicine) => (
      medicine.name.toLowerCase().includes(query)
    ));
    return withinSelectedRadius && matchesInventory;
  });

  function handleSearch(event) {
    event.preventDefault();
    setActiveSearch(searchInput.trim());
    setSelectedPharmacyId(null);
  }

  function clearSearch() {
    setSearchInput('');
    setActiveSearch('');
    setSelectedPharmacyId(null);
  }

  function handleMedicineRequest(pharmacy) {
    setSelectedPharmacyId(pharmacy.id);
    setOrderNotice('Order placed successfully! Tracking initiated.');
  }

  return (
    <div id="top" className={`app-shell${isDark ? ' dark' : ''} dark:bg-gray-900 dark:text-gray-100`}>
      <Navbar
        currentView={currentView}
        onViewChange={setCurrentView}
        location={currentLocation}
        onLocationChange={setCurrentLocation}
        isDark={isDark}
        onThemeToggle={() => setIsDark((currentTheme) => !currentTheme)}
      />
      {orderNotice && currentView === 'user' && <div className="order-success-toast" role="status"><Check size={17} />{orderNotice}</div>}
      {currentView === 'pharmacy' ? (
        <PharmacyDashboard location={currentLocation} />
      ) : (
        <>
          {showPrescriptionUpload && (
            <UploadPrescription onClose={() => setShowPrescriptionUpload(false)} />
          )}
          {showSymptomChecker && (
            <SymptomChecker location={currentLocation} onClose={() => setShowSymptomChecker(false)} />
          )}
          {showEmergencyModal && (
            <EmergencyModal location={currentLocation} onClose={() => setShowEmergencyModal(false)} />
          )}
          {selectedPharmacy && (
            <RequestTracking
              pharmacy={selectedPharmacy}
              medicine={activeSearch || 'Medicine request'}
              onClose={() => setSelectedPharmacyId(null)}
            />
          )}

          <main className="dark:bg-gray-900 dark:text-gray-100">
        <section className="hero-section dark:from-gray-900 dark:to-gray-800" aria-labelledby="hero-title">
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="hero-kicker"><span className="kicker-line" /> HEALTHCARE, CLOSER</span>
              <h1 id="hero-title">Medicine, <em>within reach.</em></h1>
              <p className="hero-description">See what local pharmacies have in stock. Compare prices, then get what you need delivered or ready for pickup.</p>
              <button className="hero-upload-button" type="button" onClick={() => setShowPrescriptionUpload(true)}>
                <FileUp size={17} aria-hidden="true" /> Upload Prescription
              </button>
              <button className="hero-symptom-button" type="button" onClick={() => setShowSymptomChecker(true)}>
                <Sparkles size={17} aria-hidden="true" /> AI Symptom Checker
              </button>
            </div>

            <aside className="hero-aside" aria-label="MedShare benefits">
              <div className="aside-index">01 / LOCAL CARE</div>
              <div className="aside-icon"><HeartPulse size={24} strokeWidth={1.7} /></div>
              <p>Better access starts with knowing what’s available near you.</p>
              <div className="aside-rule" />
              <div className="aside-detail"><Check size={16} /> Local availability</div>
              <div className="aside-detail"><Check size={16} /> Clear, upfront pricing</div>
            </aside>
            <div className="hero-decoration" aria-hidden="true"><span>m</span></div>
          </div>
        </section>

        <section className="finder-section dark:bg-gray-900 dark:border-gray-700" aria-label="Search medicines and pharmacy radius">
          <div className="finder-inner">
            <form className="finder-form" onSubmit={handleSearch} role="search">
              <div className="finder-medicine-field">
                <label className="finder-field-label" htmlFor="medicine-search">Medicine</label>
                <div className="finder-input-wrap">
                  <Search size={19} className="finder-search-icon" aria-hidden="true" />
                  <input
                    id="medicine-search"
                    type="search"
                    placeholder="Search Medicine (e.g., Paracetamol)"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                  />
                  {searchInput && (
                    <button className="clear-search" type="button" onClick={clearSearch} aria-label="Clear search">
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
              <div className="finder-radius-field">
                <label className="finder-field-label" htmlFor="search-radius">Search Radius</label>
                <div className="finder-radius-wrap">
                  <MapPin size={17} aria-hidden="true" />
                  <select id="search-radius" value={selectedRadius} onChange={(event) => setSelectedRadius(Number(event.target.value))}>
                    <option value={3}>3 km</option>
                    <option value={5}>5 km</option>
                    <option value={10}>10 km</option>
                  </select>
                  <ChevronDown size={16} className="radius-chevron" aria-hidden="true" />
                </div>
              </div>
              <button className="search-submit" type="submit">Search <ArrowRight size={17} /></button>
            </form>
            <div className="search-context">
              <MapPin size={15} aria-hidden="true" /> Showing pharmacies near <strong>{currentLocation}</strong>
            </div>
          </div>
        </section>

        <section id="pharmacies" className="results-section dark:bg-gray-900" aria-labelledby="results-title">
          <div className="results-inner">
            <div className="section-heading">
              <div>
                <div className="section-kicker">YOUR NEIGHBORHOOD</div>
                <h2 id="results-title">Pharmacies near you<span className="heading-period">.</span></h2>
              </div>
              <div className="results-count" aria-live="polite"><span>{filteredPharmacies.length.toString().padStart(2, '0')}</span> pharmacies within {selectedRadius} km</div>
            </div>

            {activeSearch && (
              <div className="active-search-row" aria-live="polite">
                <span>Showing matches for <strong>“{activeSearch}”</strong></span>
                <button type="button" onClick={clearSearch}>Clear search <X size={14} /></button>
              </div>
            )}

            {activeSearch && (
              <aside className="smart-substitute-banner dark:bg-gray-800 dark:border-gray-700" aria-label="AI Smart Substitute suggestion">
                <span className="smart-substitute-icon"><Sparkles size={17} aria-hidden="true" /></span>
                <div className="smart-substitute-copy">
                  <strong>AI Smart Substitute</strong>
                  <span>AI suggests {getGenericSuggestion(activeSearch)}. Estimated 20% lower cost in this demo.</span>
                  <small>Confirm the active ingredient, strength, and suitability with a licensed pharmacist.</small>
                </div>
                <span className="smart-substitute-savings">20% LESS</span>
              </aside>
            )}

            {filteredPharmacies.length > 0 ? (
              <div className="pharmacy-grid">
                {filteredPharmacies.map((pharmacy, index) => (
                  <div className="card-reveal" style={{ '--card-index': index }} key={pharmacy.id}>
                    <PharmacyCard
                      pharmacy={pharmacy}
                      isSelected={selectedPharmacyId === pharmacy.id}
                      onRequest={handleMedicineRequest}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" aria-live="polite">
                <div className="empty-icon"><Search size={23} /></div>
                <h3>No nearby matches yet</h3>
                <p>Try another medicine or expand your search radius.</p>
                <button type="button" className="text-button" onClick={clearSearch}>See all pharmacies <ArrowRight size={16} /></button>
              </div>
            )}

            <div className="trust-strip" id="how-it-works">
              <div className="trust-item"><ShieldCheck size={19} /><span>Trusted local pharmacies</span></div>
              <div className="trust-item"><Clock3 size={19} /><span>Availability, updated locally</span></div>
              <p>Prices shown are estimates and may vary by pharmacy.</p>
            </div>
          </div>
        </section>
          </main>

          <footer className="site-footer">
            <a className="brand footer-brand" href="#top"><span className="brand-mark"><HeartPulse size={20} /></span><span>med<span className="brand-light">share</span></span></a>
            <span>Care, connected to your community.</span>
            <span className="footer-note">For informational purposes. Always follow your clinician’s advice.</span>
          </footer>
          <button className="emergency-sos-button" type="button" onClick={() => setShowEmergencyModal(true)} aria-label="Open Emergency SOS">
            <Siren size={21} aria-hidden="true" /> <span>SOS</span>
          </button>
        </>
      )}
      <div className="creator-credit">Created by Sri Vishnu Kudikala</div>
    </div>
  );
}
