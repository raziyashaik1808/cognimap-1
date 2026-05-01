// src/App.js — Cognimap Root Application
import React, { useState, useCallback, useRef } from "react";
import MapView from "./components/MapView";
import SearchPanel from "./components/SearchPanel";
import RouteCard from "./components/RouteCard";
import ReportModal from "./components/ReportModal";
import EnvPanel from "./components/EnvPanel";
import Header from "./components/Header";
import { getRoute, getReports } from "./utils/api";
import "./App.css";

export default function App() {
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reportMode, setReportMode] = useState(false);
  const [reportModal, setReportModal] = useState(null); // { lat, lng }
  const [darkMode, setDarkMode] = useState(true);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // India default
  const [mapZoom, setMapZoom] = useState(5);
  const mapRef = useRef(null);

  // Fetch route when both points set
  const fetchRoute = useCallback(async (orig, dest) => {
    if (!orig || !dest) return;
    setLoading(true);
    setError("");
    setRoutes([]);
    setSelectedRoute(null);

    try {
      const data = await getRoute(orig.lat, orig.lng, dest.lat, dest.lng);
      setRoutes(data.routes);
      setSelectedRoute(data.routes[0]);

      // Fetch reports in the bounding box
      const allLats = [orig.lat, dest.lat];
      const allLngs = [orig.lng, dest.lng];
      const pad = 0.05;
      const reportData = await getReports({
        minLat: Math.min(...allLats) - pad,
        maxLat: Math.max(...allLats) + pad,
        minLng: Math.min(...allLngs) - pad,
        maxLng: Math.max(...allLngs) + pad,
      });
      setReports(reportData);
    } catch (e) {
      setError(e.response?.data?.error || "Failed to get route. Check API keys.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleOriginSelect = useCallback((place) => {
    setOrigin(place);
    setMapCenter([place.lat, place.lng]);
    setMapZoom(13);
    if (destination) fetchRoute(place, destination);
  }, [destination, fetchRoute]);

  const handleDestinationSelect = useCallback((place) => {
    setDestination(place);
    setMapCenter([place.lat, place.lng]);
    setMapZoom(13);
    if (origin) fetchRoute(origin, place);
  }, [origin, fetchRoute]);

  const handleMapClick = useCallback((lat, lng) => {
    if (reportMode) {
      setReportModal({ lat, lng });
    }
  }, [reportMode]);

  const handleReportSaved = useCallback((newReport) => {
    setReports((prev) => [newReport, ...prev]);
    setReportModal(null);
    setReportMode(false);
  }, []);

  const handleSwap = useCallback(() => {
    if (!origin || !destination) return;
    const tmp = origin;
    setOrigin(destination);
    setDestination(tmp);
    fetchRoute(destination, origin);
  }, [origin, destination, fetchRoute]);

  return (
    <div className={`cognimap-root ${darkMode ? "dark" : "light"}`}>
      <Header darkMode={darkMode} onToggleDark={() => setDarkMode((d) => !d)} />

      <div className="cognimap-layout">
        {/* ── LEFT PANEL ── */}
        <aside className="left-panel">
          <SearchPanel
            origin={origin}
            destination={destination}
            onOriginSelect={handleOriginSelect}
            onDestinationSelect={handleDestinationSelect}
            onSwap={handleSwap}
            loading={loading}
          />

          {error && (
            <div className="error-banner">
              <span>⚠️</span> {error}
            </div>
          )}

          {loading && (
            <div className="loading-state">
              <div className="spinner" />
              <span>Analysing routes…</span>
            </div>
          )}

          {routes.length > 0 && (
            <div className="routes-list">
              <div className="routes-header">
                <span className="routes-label">
                  {routes.length} Route{routes.length > 1 ? "s" : ""} Found
                </span>
              </div>
              {routes.map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  selected={selectedRoute?.id === route.id}
                  onSelect={() => setSelectedRoute(route)}
                />
              ))}
            </div>
          )}

          {selectedRoute && (
            <EnvPanel route={selectedRoute} />
          )}

          {/* Report Mode Toggle */}
          <div className="report-section">
            <button
              className={`report-btn ${reportMode ? "active" : ""}`}
              onClick={() => setReportMode((r) => !r)}
            >
              {reportMode ? "✕ Cancel Reporting" : "📍 Report Road Issue"}
            </button>
            {reportMode && (
              <p className="report-hint">Click anywhere on the map to mark an issue</p>
            )}
          </div>
        </aside>

        {/* ── MAP ── */}
        <main className="map-area">
          <MapView
            ref={mapRef}
            center={mapCenter}
            zoom={mapZoom}
            origin={origin}
            destination={destination}
            routes={routes}
            selectedRoute={selectedRoute}
            reports={reports}
            reportMode={reportMode}
            darkMode={darkMode}
            onMapClick={handleMapClick}
            onRouteSelect={setSelectedRoute}
          />
        </main>
      </div>

      {reportModal && (
        <ReportModal
          lat={reportModal.lat}
          lng={reportModal.lng}
          onSave={handleReportSaved}
          onClose={() => setReportModal(null)}
        />
      )}
    </div>
  );
}
