import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  RotateCcw, 
  Volume2, 
  Lightbulb, 
  Check, 
  Sparkles, 
  Compass, 
  X, 
  ArrowRight
} from 'lucide-react';
import { INDIA_ENTITIES, REGIONS, MAP_VIEWBOX } from './indiaMapData.js';
import './india-map.css';

export default function IndiaMapGame({ progress, onReward, sound = true }) {
  const [placedStates, setPlacedStates] = useState(() => {
    try {
      const saved = localStorage.getItem('kidalearn-india-puzzle');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [selectedPieceId, setSelectedPieceId] = useState(null);
  const [dragOverTargetId, setDragOverTargetId] = useState(null);
  const [discoveredEntity, setDiscoveredEntity] = useState(null);
  const [activeRegion, setActiveRegion] = useState('All');
  const [hintedStateId, setHintedStateId] = useState(null);
  const hintTimeoutRef = useRef(null);

  // Save progress
  useEffect(() => {
    try {
      localStorage.setItem('kidalearn-india-puzzle', JSON.stringify(placedStates));
    } catch {
      // ignore storage error
    }
  }, [placedStates]);

  // Speech helper
  const speakText = (text) => {
    if (!sound || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.88;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  // Filtered pieces in the tray (only showing UNPLACED pieces by default, or all filtered)
  const trayPieces = useMemo(() => {
    return INDIA_ENTITIES.filter(entity => {
      // Filter by region
      if (activeRegion === 'States' && entity.type !== 'state') return false;
      if (activeRegion === 'Union Territories' && entity.type !== 'ut') return false;
      if (!['All', 'States', 'Union Territories'].includes(activeRegion) && entity.region !== activeRegion) return false;
      return true;
    });
  }, [activeRegion]);

  const unplacedCount = INDIA_ENTITIES.filter(e => !placedStates[e.id]).length;
  const totalPlacedCount = INDIA_ENTITIES.length - unplacedCount;
  const isAllComplete = unplacedCount === 0;

  // Selected entity
  const selectedPiece = useMemo(() => {
    return INDIA_ENTITIES.find(e => e.id === selectedPieceId) || null;
  }, [selectedPieceId]);

  // Handle successful piece placement
  const handleStateSuccess = (entity) => {
    if (placedStates[entity.id]) return;

    setPlacedStates(prev => ({ ...prev, [entity.id]: true }));
    setSelectedPieceId(null);
    setHintedStateId(null);
    setDiscoveredEntity(entity);

    if (onReward) {
      onReward('match');
    }

    // Speak aloud state name and its capital!
    speakText(`${entity.name}! Capital is ${entity.capital}!`);
  };

  // Drag from Tray
  const handleDragStart = (e, entity) => {
    if (placedStates[entity.id]) return;
    e.dataTransfer.setData('text/plain', entity.id);
    setSelectedPieceId(entity.id);
  };

  // Drag over map slot
  const handleDragOver = (e, targetId) => {
    e.preventDefault();
    if (dragOverTargetId !== targetId) {
      setDragOverTargetId(targetId);
    }
  };

  const handleDragLeave = (e, targetId) => {
    if (dragOverTargetId === targetId) {
      setDragOverTargetId(null);
    }
  };

  // Drop onto map slot
  const handleDrop = (e, targetId) => {
    e.preventDefault();
    setDragOverTargetId(null);
    const droppedId = e.dataTransfer.getData('text/plain') || selectedPieceId;

    if (droppedId === targetId) {
      const entity = INDIA_ENTITIES.find(item => item.id === targetId);
      if (entity) handleStateSuccess(entity);
    } else {
      speakText('Shape does not match here. Try looking for this piece’s outline on the map!');
    }
  };

  // Tap-to-Place on Map Slot
  const handleMapSlotClick = (entity) => {
    // If state is already placed, clicking it shows its capital details
    if (placedStates[entity.id]) {
      setDiscoveredEntity(entity);
      speakText(`${entity.name}! Capital is ${entity.capital}!`);
      return;
    }

    // If kid has selected a puzzle shape from the tray
    if (selectedPiece) {
      if (selectedPiece.id === entity.id) {
        handleStateSuccess(entity);
      } else {
        speakText('That shape goes somewhere else! Compare the curves and edges.');
      }
    } else {
      // Prompt child to find this shape in tray
      setSelectedPieceId(entity.id);
      setHintedStateId(entity.id);
      speakText('Look at this groove! Find its matching shape in the puzzle tray.');
    }
  };

  // Tap on Tray Piece Card (select shape)
  const handleTrayPieceClick = (entity) => {
    if (placedStates[entity.id]) {
      setDiscoveredEntity(entity);
      speakText(`${entity.name}! Capital is ${entity.capital}!`);
      return;
    }

    if (selectedPieceId === entity.id) {
      setSelectedPieceId(null);
      setHintedStateId(null);
    } else {
      setSelectedPieceId(entity.id);
      speakText('Piece selected! Find its matching place on the India map!');
    }
  };

  // Hint button
  const handleHint = () => {
    let target = selectedPiece;
    if (!target) {
      target = trayPieces.find(p => !placedStates[p.id]) || INDIA_ENTITIES.find(p => !placedStates[p.id]);
    }

    if (!target) return;

    setSelectedPieceId(target.id);
    setHintedStateId(target.id);
    speakText('Here is where this puzzle piece fits!');

    window.clearTimeout(hintTimeoutRef.current);
    hintTimeoutRef.current = window.setTimeout(() => {
      setHintedStateId(null);
    }, 6000);
  };

  // Reset map
  const handleReset = () => {
    if (window.confirm('Reset all puzzle pieces to start this India Map again?')) {
      setPlacedStates({});
      setSelectedPieceId(null);
      setHintedStateId(null);
      setDiscoveredEntity(null);
      speakText('All puzzle pieces are back in the tray! Let’s build India!');
    }
  };

  return (
    <div className="india-puzzle-page">
      {/* Header bar */}
      <section className="puzzle-header">
        <div className="puzzle-title-area">
          <div className="eyebrow">
            <Sparkles size={16} /> JIGSAW PUZZLE
          </div>
          <h1>India <span>Map Puzzle</span> 🇮🇳</h1>
          <p className="puzzle-tagline">
            Drag the state shapes into the India map to fit the pieces and discover their capitals!
          </p>
        </div>

        <div className="puzzle-stats-bar">
          <div className="progress-pill">
            <span>🧩 {totalPlacedCount} / {INDIA_ENTITIES.length} Placed</span>
            <div className="progress-track" aria-label="Map progress">
              <div 
                className="progress-fill" 
                style={{ width: `${(totalPlacedCount / INDIA_ENTITIES.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="action-buttons">
            <button 
              type="button" 
              className="puzzle-btn btn-hint" 
              onClick={handleHint}
              title="Show where this shape fits on the map"
            >
              <Lightbulb size={18} /> Hint
            </button>
            <button 
              type="button" 
              className="puzzle-btn btn-reset" 
              onClick={handleReset}
              title="Reset puzzle pieces"
            >
              <RotateCcw size={17} /> Reset
            </button>
          </div>
        </div>
      </section>

      {/* Main Puzzle Grid: Map on Left, Shapes Tray on Right */}
      <div className="puzzle-main-stage">
        {/* Map Canvas Card */}
        <div className="map-canvas-card">
          <div className="map-compass">
            <Compass size={18} /> N
          </div>

          <svg 
            className="india-svg-map" 
            viewBox={MAP_VIEWBOX}
            role="img" 
            aria-label="Interactive Map of India with State Shapes"
          >
            <defs>
              <filter id="pieceDropShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.18" />
              </filter>
            </defs>

            {/* Ocean Water Labels */}
            <text x="80" y="580" className="map-sea-label">ARABIAN SEA</text>
            <text x="520" y="580" className="map-sea-label">BAY OF BENGAL</text>
            <text x="280" y="780" className="map-sea-label">INDIAN OCEAN</text>

            {/* India Map Puzzle Slots */}
            {INDIA_ENTITIES.map(entity => {
              const isPlaced = Boolean(placedStates[entity.id]);
              const isDragHover = dragOverTargetId === entity.id;
              const isHinted = hintedStateId === entity.id;

              return (
                <g 
                  key={entity.id}
                  className={`map-slot ${isPlaced ? 'slot-placed' : 'slot-empty'} ${isDragHover ? 'slot-drag-hover' : ''} ${isHinted ? 'slot-hinted' : ''}`}
                  onClick={() => handleMapSlotClick(entity)}
                  onDragOver={(e) => handleDragOver(e, entity.id)}
                  onDragLeave={(e) => handleDragLeave(e, entity.id)}
                  onDrop={(e) => handleDrop(e, entity.id)}
                >
                  {/* The exact state SVG path */}
                  <path
                    d={entity.path}
                    fill={isPlaced ? entity.color : 'rgba(255, 255, 255, 0.75)'}
                    stroke={isPlaced ? entity.border : '#94a3b8'}
                    strokeWidth={isPlaced ? '2' : '1.6'}
                    strokeDasharray={isPlaced ? 'none' : '3.5 2.5'}
                    filter={isPlaced ? 'url(#pieceDropShadow)' : 'none'}
                  />

                  {/* Centered label once placed */}
                  {isPlaced && (
                    <text 
                      x={entity.bounds.cx} 
                      y={entity.bounds.cy} 
                      className="slot-label"
                      style={{
                        fontSize: entity.bounds.width < 35 || entity.bounds.height < 25 ? '8.5px' : '11px'
                      }}
                    >
                      {entity.name}
                    </text>
                  )}

                  {/* Locator circle for very tiny territories so they are easy to tap/drop onto */}
                  {(entity.bounds.width < 25 || entity.bounds.height < 20) && (
                    <circle
                      cx={entity.bounds.cx}
                      cy={entity.bounds.cy}
                      r={isPlaced ? 4 : 7}
                      fill={isPlaced ? entity.border : 'rgba(234, 88, 12, 0.2)'}
                      stroke="#ea580c"
                      strokeWidth="1.5"
                      pointerEvents="none"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Puzzle Pieces Tray: SHAPES ONLY (no state names!) */}
        <div className="puzzle-tray-card">
          <div className="tray-top">
            <div className="tray-instructions">
              <span>🧩</span>
              <span>
                {selectedPiece 
                  ? 'Shape selected! Drag or tap its matching outline on the map!' 
                  : 'Drag a puzzle shape onto the map, or tap a shape then tap its spot!'}
              </span>
            </div>

            {/* Filter Chips by Region / Type */}
            <div className="filter-chips" role="tablist" aria-label="Region filters">
              {REGIONS.map(reg => (
                <button
                  key={reg}
                  type="button"
                  className={`filter-chip ${activeRegion === reg ? 'active' : ''}`}
                  onClick={() => setActiveRegion(reg)}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* Grid of State Puzzle Shapes (NO state names on the sidebar!) */}
          <div className="shapes-grid-container" aria-label="Puzzle shapes tray">
            {trayPieces.map(entity => {
              const isPlaced = Boolean(placedStates[entity.id]);
              const isSelected = selectedPieceId === entity.id;

              return (
                <div
                  key={entity.id}
                  draggable={!isPlaced}
                  onDragStart={(e) => handleDragStart(e, entity)}
                  onClick={() => handleTrayPieceClick(entity)}
                  className={`shape-tile-card ${isSelected ? 'selected' : ''} ${isPlaced ? 'placed' : ''}`}
                  title={isPlaced ? `Solved: ${entity.name}` : `Drag this puzzle shape to the map!`}
                >
                  {/* Miniature SVG rendering the actual piece shape */}
                  <div className="shape-svg-viewport">
                    <svg 
                      viewBox={entity.bounds.miniViewBox} 
                      className="tray-shape-svg"
                      aria-hidden="true"
                    >
                      <path
                        d={entity.path}
                        fill={isPlaced ? '#bbf7d0' : entity.color}
                        stroke={isPlaced ? '#16a34a' : entity.border}
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* State Name below the image */}
                  <div className="shape-tile-name" title={entity.name}>
                    {entity.name}
                  </div>

                  {/* Status indicator: Placed or drag handle */}
                  <div className="shape-tile-footer">
                    {isPlaced ? (
                      <span className="shape-placed-badge">
                        <Check size={12} /> Placed
                      </span>
                    ) : (
                      <span className="shape-drag-indicator">
                        Drag ✋
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Discovery Modal / Capital Reveal */}
      <AnimatePresence>
        {discoveredEntity && (
          <div 
            className="state-discovery-overlay"
            onClick={() => setDiscoveredEntity(null)}
          >
            <motion.div 
              className="state-discovery-card"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                type="button" 
                className="close-modal-x"
                onClick={() => setDiscoveredEntity(null)}
                aria-label="Close discovery modal"
              >
                <X size={20} />
              </button>

              {/* Render the placed state shape preview in the modal */}
              <div 
                className="discovery-shape-preview"
                style={{ background: `${discoveredEntity.color}25` }}
              >
                <svg viewBox={discoveredEntity.bounds.miniViewBox} className="modal-shape-svg">
                  <path 
                    d={discoveredEntity.path} 
                    fill={discoveredEntity.color} 
                    stroke={discoveredEntity.border} 
                    strokeWidth="3" 
                  />
                </svg>
                <span className="discovery-emoji-float">{discoveredEntity.icon}</span>
              </div>

              <span className="discovery-kicker">
                {discoveredEntity.type === 'ut' ? 'UNION TERRITORY DISCOVERED!' : 'STATE DISCOVERED!'}
              </span>
              
              <h2 className="discovery-state-name">{discoveredEntity.name}</h2>

              <div className="discovery-capital-banner">
                <span className="cap-label">Capital City</span>
                <span className="cap-value">{discoveredEntity.capital}</span>
              </div>

              <div className="discovery-fact">
                <strong>🌟 Fun Explorer Fact:</strong> {discoveredEntity.funFact}
              </div>

              <div className="discovery-actions">
                <button
                  type="button"
                  className="discovery-btn-speak"
                  onClick={() => speakText(`${discoveredEntity.name}! Capital is ${discoveredEntity.capital}. ${discoveredEntity.funFact}`)}
                >
                  <Volume2 size={18} /> Listen Again
                </button>
                <button
                  type="button"
                  className="discovery-btn-next"
                  onClick={() => setDiscoveredEntity(null)}
                >
                  Keep Exploring <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Completion Banner */}
      {isAllComplete && (
        <section className="mastery-celebration">
          <h2>🎉 Incredible Achievement, Master Explorer! 🇮🇳</h2>
          <p>
            You placed all the puzzle shapes into the map of India and discovered every state and capital!
          </p>
          <button 
            type="button" 
            className="puzzle-btn btn-hint" 
            onClick={handleReset}
          >
            <RotateCcw size={18} /> Play Again!
          </button>
        </section>
      )}
    </div>
  );
}
