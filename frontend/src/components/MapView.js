// src/components/MapView.js — Leaflet Map with routes, markers, reports
import React, { forwardRef, useEffect, useState } from "react";
import {
  MapContainer, TileLayer, Polyline, Marker, Popup,
  useMapEvents, ZoomControl, Circle
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default icon paths broken by webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom SVG markers
function createSvgIcon(color, symbol) {
  return L.divIcon({
    className: "",
    html: `<div style="
      width:32px;height:32px;border-radius:50% 50% 50% 0;
      background:${color};border:3px solid white;
      transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.4);
      display:flex;align-items:center;justify-content:center;
    ">
      <span style="transform:rotate(45deg);font-size:14px;line-height:1">${symbol}</span>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
}

const REPORT_ICONS = {
  pothole: createSvgIcon("#f97316", "🕳"),
  flooding: createSvgIcon("#3b82f6", "💧"),
  construction: createSvgIcon("#f59e0b", "🚧"),
  accident: createSvgIcon("#ef4444", "💥"),
  debris: createSvgIcon("#8b5cf6", "🪨"),
  other: createSvgIcon("#6b7280", "⚠"),
};

const ORIGIN_ICON = createSvgIcon("#22c55e", "●");
const DEST_ICON = createSvgIcon("#ef4444", "■");

// Route colors by score
function routeColor(route, selected) {
  if (!selected) return "#6b7280";
  const score = route.cognimapScore?.score ?? 50;
  if (score >= 80) return "#22c55e";
  if (score >= 60) return "#eab308";
  if (score >= 40) return "#f97316";
  return "#ef4444";
}

// Dark / light tile layers
const TILE_DARK = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const TILE_LIGHT = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTR = '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>';

// Click handler component
function ClickHandler({ onClick }) {
  useMapEvents({ click: (e) => onClick(e.latlng.lat, e.latlng.lng) });
  return null;
}

// Inner map that updates center
function MapInner({ center, zoom, origin, destination, routes, selectedRoute, reports, darkMode, onMapClick, onRouteSelect, reportMode }) {
  return (
    <>
      <TileLayer url={darkMode ? TILE_DARK : TILE_LIGHT} attribution={ATTR} />
      <ZoomControl position="bottomright" />
      <ClickHandler onClick={onMapClick} />

      {/* Routes — draw unselected first, selected on top */}
      {routes
        .filter((r) => selectedRoute && r.id !== selectedRoute.id)
        .map((route) => (
          <Polyline
            key={`bg-${route.id}`}
            positions={route.coordinates}
            pathOptions={{ color: "#4b5563", weight: 4, opacity: 0.5, dashArray: "6,4" }}
            eventHandlers={{ click: () => onRouteSelect(route) }}
          />
        ))}

      {selectedRoute && (
        <Polyline
          key={`sel-${selectedRoute.id}`}
          positions={selectedRoute.coordinates}
          pathOptions={{
            color: routeColor(selectedRoute, true),
            weight: 6,
            opacity: 0.95,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}

      {/* Origin marker */}
      {origin && (
        <Marker position={[origin.lat, origin.lng]} icon={ORIGIN_ICON}>
          <Popup className="cogni-popup">
            <strong>Origin</strong><br />{origin.shortName || origin.displayName}
          </Popup>
        </Marker>
      )}

      {/* Destination marker */}
      {destination && (
        <Marker position={[destination.lat, destination.lng]} icon={DEST_ICON}>
          <Popup className="cogni-popup">
            <strong>Destination</strong><br />{destination.shortName || destination.displayName}
          </Popup>
        </Marker>
      )}

      {/* Road issue reports */}
      {reports.map((report) => (
        <React.Fragment key={report.id}>
          <Marker
            position={[report.lat, report.lng]}
            icon={REPORT_ICONS[report.type] || REPORT_ICONS.other}
          >
            <Popup className="cogni-popup">
              <strong>{report.type.charAt(0).toUpperCase() + report.type.slice(1)}</strong>
              <br />
              Severity: <span style={{ color: report.severity === "high" ? "#ef4444" : report.severity === "medium" ? "#f97316" : "#22c55e" }}>{report.severity}</span>
              {report.description && <><br />{report.description}</>}
              <br /><small>{new Date(report.createdAt).toLocaleDateString()}</small>
            </Popup>
          </Marker>
          <Circle
            center={[report.lat, report.lng]}
            radius={80}
            pathOptions={{
              color: report.severity === "high" ? "#ef4444" : "#f97316",
              fillOpacity: 0.08,
              weight: 1,
            }}
          />
        </React.Fragment>
      ))}

      {/* Report mode cursor indicator */}
      {reportMode && (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, cursor: "crosshair", zIndex: 500, pointerEvents: "none" }} />
      )}
    </>
  );
}

const MapView = forwardRef(function MapView(
  { center, zoom, origin, destination, routes, selectedRoute, reports, darkMode, onMapClick, onRouteSelect, reportMode },
  ref
) {
  const [tileKey, setTileKey] = useState(darkMode ? "dark" : "light");

  useEffect(() => {
    setTileKey(darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <div className={`map-container ${reportMode ? "report-cursor" : ""}`}>
      <MapContainer
        ref={ref}
        center={center}
        zoom={zoom}
        style={{ height: "100%", width: "100%", background: darkMode ? "#1a1a2e" : "#e8f4f8" }}
        zoomControl={false}
      >
        <MapInner
          key={tileKey}
          center={center}
          zoom={zoom}
          origin={origin}
          destination={destination}
          routes={routes}
          selectedRoute={selectedRoute}
          reports={reports}
          darkMode={darkMode}
          onMapClick={onMapClick}
          onRouteSelect={onRouteSelect}
          reportMode={reportMode}
        />
      </MapContainer>

      {/* Map legend */}
      <div className="map-legend">
        <div className="legend-item"><span style={{ background: "#22c55e" }} />Safe Route</div>
        <div className="legend-item"><span style={{ background: "#eab308" }} />Moderate</div>
        <div className="legend-item"><span style={{ background: "#ef4444" }} />Risky Route</div>
        <div className="legend-divider" />
        <div className="legend-item"><span style={{ background: "#f97316", borderRadius: "50%" }} />Road Issue</div>
      </div>

      {reportMode && (
        <div className="report-mode-banner">
          📍 Report Mode Active — Click map to place a marker
        </div>
      )}
    </div>
  );
});

export default MapView;
