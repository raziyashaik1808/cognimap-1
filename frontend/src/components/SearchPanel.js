// src/components/SearchPanel.js — Location Search with Autocomplete
import React, { useState, useEffect, useRef } from "react";
import { geocode } from "../utils/api";
import { useDebounce } from "../hooks/useDebounce";

function PlaceInput({ label, icon, value, onSelect, placeholder }) {
  const [query, setQuery] = useState(value?.displayName || "");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const debouncedQ = useDebounce(query, 450);
  const inputRef = useRef(null);

  useEffect(() => {
    if (value) setQuery(value.shortName || value.displayName || "");
  }, [value]);

  useEffect(() => {
    if (!debouncedQ || debouncedQ.length < 3 || !focused) {
      setResults([]);
      return;
    }
    setLoading(true);
    geocode(debouncedQ)
      .then(setResults)
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQ, focused]);

  const handleSelect = (place) => {
    setQuery(place.shortName || place.displayName.split(",")[0]);
    setResults([]);
    onSelect(place);
    inputRef.current?.blur();
  };

  return (
    <div className="place-input-wrap">
      <label className="place-label">{icon} {label}</label>
      <div className="place-input-inner">
        <input
          ref={inputRef}
          className="place-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          placeholder={placeholder}
          autoComplete="off"
        />
        {loading && <div className="input-spinner" />}
      </div>

      {results.length > 0 && focused && (
        <ul className="autocomplete-list">
          {results.map((r) => (
            <li key={r.placeId} className="autocomplete-item" onMouseDown={() => handleSelect(r)}>
              <span className="ac-icon">📍</span>
              <div>
                <div className="ac-name">{r.shortName}</div>
                <div className="ac-addr">{r.displayName.split(",").slice(1, 3).join(",").trim()}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SearchPanel({ origin, destination, onOriginSelect, onDestinationSelect, onSwap, loading }) {
  return (
    <div className="search-panel">
      <div className="search-fields">
        <PlaceInput
          label="Origin"
          icon="🟢"
          value={origin}
          onSelect={onOriginSelect}
          placeholder="Search starting location…"
        />

        <div className="swap-row">
          <div className="connector-line" />
          <button className="swap-btn" onClick={onSwap} title="Swap origin & destination" disabled={!origin || !destination}>
            ⇅
          </button>
        </div>

        <PlaceInput
          label="Destination"
          icon="🔴"
          value={destination}
          onSelect={onDestinationSelect}
          placeholder="Search destination…"
        />
      </div>

      {loading && (
        <div className="search-computing">
          <div className="compute-dots">
            <span /><span /><span />
          </div>
          Computing optimal routes…
        </div>
      )}
    </div>
  );
}
