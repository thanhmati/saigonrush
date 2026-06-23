import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Coffee, Shield, Zap, Terminal, AlertTriangle, Disc } from 'lucide-react';

export default function HUD() {
  const {
    score,
    coffeeCount,
    speed,
    powerups,
    collectCoffee,
    incrementScore,
    activatePowerUp,
    tickPowerUps,
    endGame
  } = useGameStore();

  const [showDevTools, setShowDevTools] = useState(false);
  const maxSpeed = 35; // Giới hạn tốc độ tối đa quy định trong store

  // Vòng lặp tick power-up thời gian thực trong giao diện
  useEffect(() => {
    let lastTime = performance.now();
    let frameId;

    const loop = (now) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      tickPowerUps(delta);
      // Giả lập tăng điểm nhẹ liên tục khi chơi
      const hasMultiplier = useGameStore.getState().powerups.multiplier > 0;
      const scoreMultiplier = hasMultiplier ? 2 : 1;
      incrementScore(delta * 10 * (speed / 15) * scoreMultiplier);
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [speed, tickPowerUps, incrementScore]);

  // Tính toán stroke-dashoffset cho đồng hồ công tơ mét xe máy
  // Chu vi nửa vòng tròn bán kính 36 là khoảng 113 (PI * R)
  // Góc chạy từ trái qua phải
  const speedPercentage = Math.min(1, speed / maxSpeed);
  const dashArray = 113;
  const dashOffset = dashArray - (dashArray * speedPercentage);

  return (
    <div className="hud-overlay">
      {/* HUD Header: Trạng thái điểm, Cà phê và Đồng hồ tốc độ */}
      <div className="hud-header ui-interactive">
        
        {/* Score Card */}
        <div className="hud-stat-panel score-panel gaming-slanted-card neon-border-green">
          <span className="stat-label-gaming gaming-font">KHOẢNG CÁCH RUN</span>
          <span className="stat-value-gaming gaming-font">
            {Math.floor(score).toLocaleString()}
            <span className="unit-gaming">M</span>
          </span>
        </div>

        {/* Speedometer (Đồng hồ công tơ mét xe máy) */}
        <div className="speedometer-panel gaming-slanted-card neon-border-orange">
          <div className="speedometer-gauge-wrapper">
            <svg viewBox="0 0 100 50" className="speedometer-arc">
              {/* Nền xám mờ */}
              <path 
                d="M 14 45 A 36 36 0 0 1 86 45" 
                fill="none" 
                stroke="rgba(255,255,255,0.06)" 
                strokeWidth="7" 
                strokeLinecap="round" 
              />
              {/* Vòng cung tốc độ active */}
              <path 
                d="M 14 45 A 36 36 0 0 1 86 45" 
                fill="none" 
                stroke="url(#speedGradient)" 
                strokeWidth="8" 
                strokeLinecap="round" 
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.15s ease-out' }}
              />
              
              <defs>
                <linearGradient id="speedGradient" x1="0%" y1="100%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--primary-neon)" />
                  <stop offset="60%" stopColor="var(--accent-neon)" />
                  <stop offset="100%" stopColor="var(--pink-neon)" />
                </linearGradient>
              </defs>
            </svg>
            
            <div className="speedometer-center-text">
              <span className="speed-number gaming-font">{speed.toFixed(1)}</span>
              <span className="speed-unit gaming-font">M/S</span>
            </div>
          </div>
          <span className="stat-label-gaming speed-label gaming-font">TỐC ĐỘ XE</span>
        </div>

        {/* Coffee Card */}
        <div className="hud-stat-panel coffee-panel gaming-slanted-card neon-border-pink">
          <div className="coffee-hud-content">
            <Coffee className="coffee-icon-hud neon-flicker" size={26} />
            <div className="coffee-hud-text">
              <span className="stat-label-gaming gaming-font">CÀ PHÊ SỮA ĐÁ</span>
              <span className="stat-value-gaming gaming-font color-coffee">{coffeeCount}</span>
            </div>
          </div>
        </div>

      </div>

      {/* HUD Sidebar: Danh sách Power-ups đếm ngược dạng Segmented */}
      <div className="hud-sidebar">
        {powerups.shield > 0 && (
          <div className={`powerup-card neon-border-green ${powerups.shield < 3 ? 'low-time-pulse' : ''}`}>
            <div className="powerup-header-row">
              <div className="powerup-icon-glow green">
                <Shield size={16} />
              </div>
              <span className="powerup-name-text gaming-font">NÓN LÁ (KHIÊN)</span>
              <span className="powerup-timer-text gaming-font">{powerups.shield.toFixed(1)}S</span>
            </div>
            <div className="powerup-segmented-bar-outer">
              <div 
                className="powerup-segmented-bar-fill fill-green" 
                style={{ width: `${(powerups.shield / 10) * 100}%` }}
              />
            </div>
          </div>
        )}

        {powerups.magnet > 0 && (
          <div className={`powerup-card neon-border-orange ${powerups.magnet < 3 ? 'low-time-pulse' : ''}`}>
            <div className="powerup-header-row">
              <div className="powerup-icon-glow orange">
                <Zap size={16} />
              </div>
              <span className="powerup-name-text gaming-font">BÁNH MÌ (HÚT CÀ PHÊ)</span>
              <span className="powerup-timer-text gaming-font">{powerups.magnet.toFixed(1)}S</span>
            </div>
            <div className="powerup-segmented-bar-outer">
              <div 
                className="powerup-segmented-bar-fill fill-orange" 
                style={{ width: `${(powerups.magnet / 15) * 100}%` }}
              />
            </div>
          </div>
        )}

        {powerups.multiplier > 0 && (
          <div className={`powerup-card neon-border-pink ${powerups.multiplier < 3 ? 'low-time-pulse' : ''}`}>
            <div className="powerup-header-row">
              <div className="powerup-icon-glow pink">
                <Coffee size={16} />
              </div>
              <span className="powerup-name-text gaming-font">TRÀ ĐÁ (X2 ĐIỂM)</span>
              <span className="powerup-timer-text gaming-font">{powerups.multiplier.toFixed(1)}S</span>
            </div>
            <div className="powerup-segmented-bar-outer">
              <div 
                className="powerup-segmented-bar-fill fill-pink" 
                style={{ width: `${(powerups.multiplier / 12) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Dev Simulation Tools Panel - Hacker Console Style */}
      <div className="dev-tools-container ui-interactive">
        <button 
          className="dev-toggle-hacker gaming-font"
          onClick={() => setShowDevTools(!showDevTools)}
        >
          <Terminal size={14} style={{ marginRight: '6px' }} />
          {showDevTools ? 'DISCONNECT CONSOLE' : 'CONNECT DEBUG CONSOLE'}
        </button>

        {showDevTools && (
          <div className="dev-panel-hacker neon-border-green">
            <div className="hacker-header">
              <Disc size={12} className="hacker-dot" />
              <span className="hacker-title gaming-font">SYSTEM DEBUG PANEL v1.0</span>
            </div>
            <p className="hacker-desc">&gt;&gt;&gt; SIMULATE GAMEPLAY CONTROLS FOR TESTING</p>
            <div className="dev-actions-grid">
              <button className="hacker-btn action-coffee" onClick={collectCoffee}>
                +1 COFFEE
              </button>
              <button className="hacker-btn" onClick={() => incrementScore(250)}>
                +250M SCORE
              </button>
              <button className="hacker-btn action-shield" onClick={() => activatePowerUp('shield', 10)}>
                SHIELD (10S)
              </button>
              <button className="hacker-btn action-magnet" onClick={() => activatePowerUp('magnet', 15)}>
                MAGNET (15S)
              </button>
              <button className="hacker-btn action-multiplier" onClick={() => activatePowerUp('multiplier', 12)}>
                MULTIPLIER (12S)
              </button>
              <button className="hacker-btn action-crash" onClick={endGame}>
                <AlertTriangle size={12} style={{ marginRight: '4px' }} />
                CRASH TEST
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .hud-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }

        /* --- STAT PANELS --- */
        .hud-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          width: 100%;
          gap: 12px;
        }

        .hud-stat-panel {
          background: rgba(15, 23, 42, 0.88);
          padding: 6px 12px;
          min-width: 110px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .stat-label-gaming {
          font-size: 0.6rem;
          font-weight: bold;
          letter-spacing: 0.5px;
          color: #64748b;
          margin-bottom: 1px;
        }

        .stat-value-gaming {
          font-size: 1.25rem;
          color: #fff;
          line-height: 1.1;
        }

        .unit-gaming {
          font-size: 0.75rem;
          color: var(--primary-neon);
          margin-left: 2px;
        }

        .color-coffee {
          color: var(--accent-neon);
          text-shadow: 0 0 6px rgba(249, 115, 22, 0.3);
        }

        .coffee-hud-content {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .coffee-icon-hud {
          color: var(--accent-neon);
          filter: drop-shadow(0 0 5px rgba(249, 115, 22, 0.6));
        }

        .coffee-hud-text {
          display: flex;
          flex-direction: column;
        }

        /* --- SPEEDOMETER --- */
        .speedometer-panel {
          background: rgba(15, 23, 42, 0.9);
          padding: 4px 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 110px;
          position: relative;
        }

        .speedometer-gauge-wrapper {
          position: relative;
          width: 70px;
          height: 35px;
          overflow: hidden;
        }

        .speedometer-arc {
          width: 100%;
          height: 100%;
        }

        .speedometer-center-text {
          position: absolute;
          bottom: 1px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          line-height: 1;
        }

        .speed-number {
          font-size: 1.1rem;
          color: #fff;
          font-weight: 800;
        }

        .speed-unit {
          font-size: 0.55rem;
          color: var(--accent-neon);
          letter-spacing: 0.2px;
        }

        .speed-label {
          margin-top: 2px;
        }

        /* --- POWERUPS SIDEBAR --- */
        .hud-sidebar {
          position: absolute;
          top: 68px;
          right: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 170px;
        }

        .powerup-card {
          background: rgba(15, 23, 42, 0.93);
          padding: 6px 10px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          border-radius: 4px;
          animation: slideInHUD 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.2);
        }

        @keyframes slideInHUD {
          from { transform: translateX(40px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        .powerup-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
        }

        .powerup-icon-glow {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border-radius: 4px;
          color: #000;
        }

        .powerup-icon-glow.green {
          background: var(--primary-neon);
          box-shadow: 0 0 6px rgba(34, 197, 94, 0.5);
        }

        .powerup-icon-glow.orange {
          background: var(--accent-neon);
          box-shadow: 0 0 6px rgba(249, 115, 22, 0.5);
        }

        .powerup-icon-glow.pink {
          background: var(--pink-neon);
          box-shadow: 0 0 6px rgba(244, 63, 94, 0.5);
        }

        .powerup-name-text {
          font-size: 0.65rem;
          color: #fff;
          flex: 1;
          margin-left: 6px;
        }

        .powerup-timer-text {
          font-size: 0.7rem;
          color: #94a3b8;
        }

        .powerup-segmented-bar-outer {
          width: 100%;
          height: 6px;
          background: rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 1px;
          overflow: hidden;
        }

        .powerup-segmented-bar-fill {
          height: 100%;
          transition: width 0.1s linear;
        }

        .powerup-segmented-bar-fill.fill-green {
          background-image: repeating-linear-gradient(
            90deg,
            var(--primary-neon),
            var(--primary-neon) 3px,
            transparent 3px,
            transparent 5px
          );
        }

        .powerup-segmented-bar-fill.fill-orange {
          background-image: repeating-linear-gradient(
            90deg,
            var(--accent-neon),
            var(--accent-neon) 3px,
            transparent 3px,
            transparent 5px
          );
        }

        .powerup-segmented-bar-fill.fill-pink {
          background-image: repeating-linear-gradient(
            90deg,
            var(--pink-neon),
            var(--pink-neon) 3px,
            transparent 3px,
            transparent 5px
          );
        }

        .low-time-pulse {
          animation: pulse-border-red 0.5s infinite alternate;
        }

        @keyframes pulse-border-red {
          0% { border-color: rgba(255, 255, 255, 0.1); }
          100% { border-color: var(--pink-neon); box-shadow: 0 0 8px rgba(244, 63, 94, 0.3); }
        }

        /* --- DEBUG PANEL HACKER --- */
        .dev-tools-container {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
          margin-top: auto;
          width: 320px;
        }

        .dev-toggle-hacker {
          background: rgba(15, 23, 42, 0.95);
          border: 2px solid #334155;
          color: #94a3b8;
          padding: 6px 12px;
          font-size: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .dev-toggle-hacker:hover {
          border-color: var(--primary-neon);
          color: var(--primary-neon);
          box-shadow: 0 0 10px rgba(34, 197, 94, 0.2);
        }

        .dev-panel-hacker {
          width: 100%;
          background: rgba(10, 15, 30, 0.96);
          padding: 15px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-family: 'Courier New', Courier, monospace;
        }

        .hacker-header {
          display: flex;
          align-items: center;
          gap: 6px;
          border-bottom: 1px solid rgba(34, 197, 94, 0.2);
          padding-bottom: 6px;
        }

        .hacker-dot {
          color: var(--primary-neon);
          animation: blink-dot 1s infinite alternate;
        }

        @keyframes blink-dot {
          from { opacity: 0.3; }
          to { opacity: 1; }
        }

        .hacker-title {
          font-size: 0.8rem;
          color: var(--primary-neon);
        }

        .hacker-desc {
          font-size: 0.65rem;
          color: #64748b;
        }

        .dev-actions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }

        .hacker-btn {
          background: #0f172a;
          border: 1px solid #334155;
          color: #cbd5e1;
          padding: 6px 4px;
          font-size: 0.7rem;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.1s;
        }

        .hacker-btn:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: #475569;
        }

        .hacker-btn.action-coffee:hover { color: var(--accent-neon); border-color: var(--accent-neon); }
        .hacker-btn.action-shield:hover { color: var(--primary-neon); border-color: var(--primary-neon); }
        .hacker-btn.action-magnet:hover { color: var(--accent-neon); border-color: var(--accent-neon); }
        .hacker-btn.action-multiplier:hover { color: var(--pink-neon); border-color: var(--pink-neon); }
        .hacker-btn.action-crash {
          grid-column: span 2;
          background: rgba(244, 63, 94, 0.08);
          border-color: rgba(244, 63, 94, 0.3);
          color: var(--pink-neon);
        }
        .hacker-btn.action-crash:hover {
          background: rgba(244, 63, 94, 0.2);
          border-color: var(--pink-neon);
        }

        /* --- RESPONSIVE --- */
        @media (max-width: 768px) {
          .hud-overlay {
            padding: 12px;
          }
          .hud-header {
            gap: 6px;
          }
          .hud-stat-panel {
            padding: 8px 12px;
            min-width: 100px;
          }
          .stat-value-gaming {
            font-size: 1.3rem;
          }
          .speedometer-panel {
            min-width: 110px;
            padding: 6px 12px;
          }
          .speedometer-gauge-wrapper {
            width: 80px;
            height: 40px;
          }
          .speed-number {
            font-size: 1.1rem;
          }
          .hud-sidebar {
            width: 180px;
            top: 74px;
            right: 12px;
          }
          .powerup-name-text {
            font-size: 0.65rem;
          }
          .dev-tools-container {
            width: 100%;
            max-width: 250px;
          }
        }
      `}</style>
    </div>
  );
}
