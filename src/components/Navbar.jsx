import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, CirclePlus, Crosshair, LoaderCircle, MapPin, Moon, Store, Sun } from 'lucide-react';

export default function Navbar({ currentView, onViewChange, location, onLocationChange, isDark, onThemeToggle }) {
  const [isDetecting, setIsDetecting] = useState(false);
  const [hasDetectedLocation, setHasDetectedLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [manualLocation, setManualLocation] = useState('');

  function detectLocation() {
    if (isDetecting) return;

    setIsDetecting(true);
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError('Location is not supported by this browser. Enter your city manually.');
      setIsDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const query = new URLSearchParams({
          format: 'json',
          lat: String(coords.latitude),
          lon: String(coords.longitude),
        });
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${query.toString()}`, {
          headers: { 'Accept-Language': 'en' },
        });

        if (!response.ok) throw new Error('Reverse geocoding failed');

        const result = await response.json();
        const address = result.address ?? {};
        const city = address.city || address.town || address.village || address.municipality || address.hamlet || address.county || address.suburb;
        const state = address.state || address.state_district;

        if (!city) throw new Error('No city information was returned');

        onLocationChange([city, state].filter(Boolean).join(', '));
        setHasDetectedLocation(true);
      } catch {
        setLocationError('We could not find your location. Enter your city manually.');
      } finally {
        setIsDetecting(false);
      }
    }, (error) => {
      const message = error.code === 1
        ? 'Location access denied. Enter your city or town manually.'
        : error.code === 2
          ? 'Your position is unavailable. Enter your city or town manually.'
          : 'Location request timed out. Try again or enter your city manually.';
      setLocationError(message);
      setIsDetecting(false);
    }, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60000,
    });
  }

  function submitManualLocation(event) {
    event.preventDefault();
    const nextLocation = manualLocation.trim();
    if (!nextLocation) return;

    onLocationChange(nextLocation);
    setHasDetectedLocation(true);
    setLocationError('');
  }

  return (
    <header className="site-header dark:bg-gray-900/80 dark:border-gray-700 backdrop-blur-md">
      <nav className="nav-shell" aria-label="Main navigation">
        <a className="brand" href="#top" aria-label="MedShare home">
          <span className="brand-mark" aria-hidden="true"><CirclePlus size={22} strokeWidth={2.3} /></span>
          <span>med<span className="brand-light">share</span></span>
        </a>

        <div className="nav-location">
          <MapPin size={16} strokeWidth={1.8} aria-hidden="true" />
          <button className="location-detect-button dark:bg-gray-800 dark:text-gray-100 dark:border-gray-700" type="button" onClick={detectLocation} disabled={isDetecting}>
            {isDetecting ? <LoaderCircle className="location-spinner" size={15} aria-hidden="true" /> : <Crosshair size={15} aria-hidden="true" />}
            <span>{isDetecting ? 'Detecting...' : hasDetectedLocation ? location : 'Detect My Location'}</span>
          </button>
          {locationError && (
            <div className="location-fallback dark:bg-gray-900 dark:border-gray-700">
              <p role="alert">{locationError}</p>
              <form className="manual-location-form" onSubmit={submitManualLocation}>
                <label className="sr-only" htmlFor="manual-location">Enter your city or town</label>
                <input
                  id="manual-location"
                  type="text"
                  value={manualLocation}
                  onChange={(event) => setManualLocation(event.target.value)}
                  placeholder="e.g. Palvancha, Telangana"
                  autoComplete="address-level2"
                />
                <button type="submit" disabled={!manualLocation.trim()}>Use location</button>
              </form>
            </div>
          )}
        </div>

        {currentView === 'user' && (
          <div className="nav-links">
            <a href="#pharmacies">Find a pharmacy</a>
            <a href="#how-it-works">How it works</a>
          </div>
        )}

        <div className="nav-actions">
          <button className="theme-toggle dark:bg-gray-800 dark:text-gray-100 dark:border-gray-700" type="button" onClick={onThemeToggle} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
            {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button className={`nav-cta${currentView === 'pharmacy' ? ' nav-cta-back' : ''}`} type="button" onClick={() => onViewChange(currentView === 'user' ? 'pharmacy' : 'user')}>
            {currentView === 'user' ? <><Store size={16} aria-hidden="true" /><span className="nav-cta-label">Pharmacy Portal</span><ArrowUpRight size={15} aria-hidden="true" /></> : <><ArrowLeft size={16} aria-hidden="true" /><span className="nav-cta-label">Patient View</span></>}
          </button>
        </div>
      </nav>
    </header>
  );
}
