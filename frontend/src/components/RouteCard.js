// src/components/RouteCard.js — Individual route display card
import React from "react";
import { formatDuration, formatDistance } from "../utils/api";

const SCORE_COLORS = {
  green: "#22c55e",
  yellow: "#eab308",
  orange: "#f97316",
  red: "#ef4444",
};

export default function RouteCard({ route, selected, onSelect }) {
  const { cognimapScore, distance, duration, label, recommended, safetyReports } = route;
  const scoreColor = SCORE_COLORS[cognimapScore.color] || "#22c55e";

  return (
    <div
      className={`route-card ${selected ? "selected" : ""}`}
      onClick={onSelect}
    >
      <div className="route-card-top">
        <div className="route-card-label">
          {label}
          {recommended && <span className="badge-recommended">★ Best</span>}
        </div>
        <div className="route-score" style={{ color: scoreColor }}>
          <div className="score-ring" style={{ "--score-color": scoreColor, "--score": cognimapScore.score }}>
            <svg viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3" />
              <circle
                cx="20" cy="20" r="16" fill="none"
                stroke={scoreColor}
                strokeWidth="3"
                strokeDasharray={`${cognimapScore.score} 100`}
                strokeDashoffset="25"
                strokeLinecap="round"
                transform="rotate(-90 20 20)"
                style={{ transition: "stroke-dasharray 1s ease" }}
              />
            </svg>
            <span className="score-num">{cognimapScore.score}</span>
          </div>
          <span className="score-grade">{cognimapScore.grade}</span>
        </div>
      </div>

      <div className="route-metrics">
        <div className="metric">
          <span className="metric-icon">🕐</span>
          <div>
            <div className="metric-value">{formatDuration(duration)}</div>
            <div className="metric-key">Duration</div>
          </div>
        </div>
        <div className="metric">
          <span className="metric-icon">📏</span>
          <div>
            <div className="metric-value">{formatDistance(distance)}</div>
            <div className="metric-key">Distance</div>
          </div>
        </div>
        <div className="metric">
          <span className="metric-icon">⚠️</span>
          <div>
            <div className="metric-value">{safetyReports}</div>
            <div className="metric-key">Issues</div>
          </div>
        </div>
      </div>

      <div className="score-bar-wrap">
        <div className="score-bar-track">
          <div
            className="score-bar-fill"
            style={{
              width: `${cognimapScore.score}%`,
              background: scoreColor,
            }}
          />
        </div>
        <span className="score-bar-label" style={{ color: scoreColor }}>
          Cognimap Score
        </span>
      </div>
    </div>
  );
}
