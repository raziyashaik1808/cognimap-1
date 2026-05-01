// src/components/EnvPanel.js — Environmental data for selected route
import React from "react";

const AQI_CONFIG = {
  1: { label: "Good", color: "#22c55e", bg: "#052e16" },
  2: { label: "Fair", color: "#84cc16", bg: "#1a2e05" },
  3: { label: "Moderate", color: "#f59e0b", bg: "#2d1b04" },
  4: { label: "Poor", color: "#ef4444", bg: "#2d0707" },
  5: { label: "Very Poor", color: "#a855f7", bg: "#1e0835" },
};

function AQIGauge({ aqi }) {
  const config = AQI_CONFIG[aqi] || AQI_CONFIG[1];
  const pct = ((aqi - 1) / 4) * 100;

  return (
    <div className="aqi-gauge-wrap">
      <div className="aqi-gauge-bar">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="aqi-segment"
            style={{
              background: AQI_CONFIG[i].color,
              opacity: aqi === i ? 1 : 0.25,
            }}
          />
        ))}
        <div
          className="aqi-cursor"
          style={{ left: `${Math.max(0, Math.min(96, pct))}%` }}
        />
      </div>
      <div className="aqi-labels">
        <span>Good</span><span>Fair</span><span>Mod</span><span>Poor</span><span>V.Poor</span>
      </div>
    </div>
  );
}

function WeatherIcon({ description }) {
  const d = (description || "").toLowerCase();
  if (d.includes("thunder")) return "⛈️";
  if (d.includes("rain") || d.includes("drizzle")) return "🌧️";
  if (d.includes("snow")) return "❄️";
  if (d.includes("fog") || d.includes("mist") || d.includes("haze")) return "🌫️";
  if (d.includes("cloud")) return "⛅";
  return "☀️";
}

export default function EnvPanel({ route }) {
  if (!route) return null;
  const { aqi, weather, cognimapScore } = route;
  if (!aqi || !weather) return null;

  const aqiConf = AQI_CONFIG[aqi.aqi] || AQI_CONFIG[1];
  const { breakdown } = cognimapScore;

  return (
    <div className="env-panel">
      <div className="env-header">🌍 Environmental Snapshot</div>

      {/* AQI */}
      <div className="env-card">
        <div className="env-card-top">
          <div>
            <div className="env-card-title">Air Quality Index</div>
            <div className="env-card-value" style={{ color: aqiConf.color }}>
              {aqi.aqi} — {aqi.label}
            </div>
          </div>
          <div className="env-badge" style={{ background: aqiConf.bg, color: aqiConf.color }}>
            AQI {aqi.aqi}
          </div>
        </div>
        <AQIGauge aqi={aqi.aqi} />
        {aqi.components?.pm2_5 && (
          <div className="pollutants">
            <span>PM2.5: {aqi.components.pm2_5?.toFixed(1)} μg/m³</span>
            <span>NO₂: {aqi.components.no2?.toFixed(1)} μg/m³</span>
            <span>O₃: {aqi.components.o3?.toFixed(1)} μg/m³</span>
          </div>
        )}
      </div>

      {/* Weather */}
      <div className="env-card">
        <div className="env-card-title">Weather Conditions</div>
        <div className="weather-row">
          <div className="weather-icon">
            <WeatherIcon description={weather.description} />
          </div>
          <div className="weather-details">
            <div className="weather-desc">{weather.description}</div>
            <div className="weather-stats">
              <span>🌡️ {weather.temp}°C</span>
              <span>💧 {weather.humidity}%</span>
              <span>💨 {weather.windSpeed?.toFixed(1)} m/s</span>
            </div>
          </div>
          <div className={`weather-risk risk-${weather.risk > 6 ? "high" : weather.risk > 3 ? "med" : "low"}`}>
            Risk: {weather.risk}/10
          </div>
        </div>
      </div>

      {/* Score breakdown */}
      {breakdown && (
        <div className="env-card">
          <div className="env-card-title">Score Breakdown</div>
          <div className="breakdown-bars">
            {[
              { label: "Time", val: breakdown.timeNorm, icon: "🕐" },
              { label: "Distance", val: breakdown.distNorm, icon: "📏" },
              { label: "Air Quality", val: breakdown.aqiNorm, icon: "🌿" },
              { label: "Weather", val: breakdown.weatherNorm, icon: "🌦️" },
              { label: "Road Safety", val: breakdown.safetyNorm, icon: "⚠️" },
            ].map(({ label, val, icon }) => (
              <div key={label} className="breakdown-row">
                <span className="breakdown-label">{icon} {label}</span>
                <div className="breakdown-track">
                  <div
                    className="breakdown-fill"
                    style={{
                      width: `${Math.round(val)}%`,
                      background: val > 70 ? "#ef4444" : val > 40 ? "#f59e0b" : "#22c55e",
                    }}
                  />
                </div>
                <span className="breakdown-val">{Math.round(val)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
