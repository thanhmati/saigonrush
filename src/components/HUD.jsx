import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Coffee, Shield, Zap, Flame, Terminal, HelpCircle, AlertTriangle } from 'lucide-react';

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

  return (
    <div className="hud-overlay">
      {/* HUD Header: Trạng thái điểm và Cà phê */}
      <div className="hud-header ui-interactive">
        <div className="glass-panel stat-card score-card">
          <span className="stat-label">KHOẢNG CÁCH</span>
          <span className="stat-value">{Math.floor(score).toLocaleString()}<span className="unit">m</span></span>
        </div>

        <div className="glass-panel stat-card coffee-card">
          <Coffee className="icon coffee-icon" />
          <div className="stat-text">
            <span className="stat-label">CÀ PHÊ</span>
            <span className="stat-value">{coffeeCount}</span>
          </div>
        </div>

        <div className="glass-panel stat-card speed-card">
          <Flame className="icon speed-icon" />
          <div className="stat-text">
            <span className="stat-label">TỐC ĐỘ</span>
            <span className="stat-value">{speed.toFixed(1)}<span className="unit">m/s</span></span>
          </div>
        </div>
      </div>

      {/* HUD Sidebar: Danh sách Power-ups đang chạy */}
      <div className="hud-sidebar">
        {powerups.shield > 0 && (
          <div className="glass-panel powerup-indicator shield-active glow-green-panel">
            <div className="powerup-icon-wrapper">
              <Shield size={18} />
            </div>
            <div className="powerup-info">
              <span className="powerup-name">NÓN LÁ (KHIÊN)</span>
              <div className="progress-bg">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(powerups.shield / 10) * 100}%`, backgroundColor: '#4ade80' }}
                />
              </div>
            </div>
            <span className="powerup-time">{powerups.shield.toFixed(1)}s</span>
          </div>
        )}

        {powerups.magnet > 0 && (
          <div className="glass-panel powerup-indicator magnet-active glow-orange-panel">
            <div className="powerup-icon-wrapper">
              <Zap size={18} />
            </div>
            <div className="powerup-info">
              <span className="powerup-name">BÁNH MÌ (HÚT)</span>
              <div className="progress-bg">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(powerups.magnet / 15) * 100}%`, backgroundColor: '#fb923c' }}
                />
              </div>
            </div>
            <span className="powerup-time">{powerups.magnet.toFixed(1)}s</span>
          </div>
        )}

        {powerups.multiplier > 0 && (
          <div className="glass-panel powerup-indicator multiplier-active">
            <div className="powerup-icon-wrapper" style={{ backgroundColor: '#a855f7' }}>
              <Coffee size={18} />
            </div>
            <div className="powerup-info">
              <span className="powerup-name">TRÀ ĐÁ (X2)</span>
              <div className="progress-bg">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(powerups.multiplier / 12) * 100}%`, backgroundColor: '#c084fc' }}
                />
              </div>
            </div>
            <span className="powerup-time">{powerups.multiplier.toFixed(1)}s</span>
          </div>
        )}
      </div>

      {/* Dev Simulation Tools Panel */}
      <div className="dev-tools-container ui-interactive">
        <button 
          className="btn-secondary dev-toggle-btn"
          onClick={() => setShowDevTools(!showDevTools)}
        >
          <Terminal size={16} />
          {showDevTools ? 'Ẩn DevTools' : 'Hiện DevTools'}
        </button>

        {showDevTools && (
          <div className="glass-panel dev-panel">
            <h4>Bảng thử nghiệm Gameplay (Phase 1)</h4>
            <p className="dev-desc">Dùng các nút dưới đây để mô phỏng tương tác trước khi tích hợp canvas 3D.</p>
            <div className="dev-actions">
              <button className="dev-btn green" onClick={collectCoffee}>
                +1 Ly Cà Phê
              </button>
              <button className="dev-btn" onClick={() => incrementScore(250)}>
                +250m Điểm
              </button>
              <button className="dev-btn yellow" onClick={() => activatePowerUp('shield', 10)}>
                Nhặt Nón Lá (10s)
              </button>
              <button className="dev-btn orange" onClick={() => activatePowerUp('magnet', 15)}>
                Nhặt Bánh Mì (15s)
              </button>
              <button className="dev-btn purple" onClick={() => activatePowerUp('multiplier', 12)}>
                Nhặt Trà Đá (12s)
              </button>
              <button className="dev-btn red" onClick={endGame}>
                <AlertTriangle size={14} style={{ marginRight: '4px' }} />
                Mô phỏng va chạm (Game Over)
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
          padding: 24px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }

        /* --- STAT CARDS --- */
        .hud-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          gap: 16px;
        }

        .stat-card {
          padding: 10px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 140px;
        }

        .score-card {
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }

        .stat-label {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 1px;
          color: rgba(255, 255, 255, 0.5);
          text-transform: uppercase;
        }

        .stat-value {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.6rem;
          color: #fff;
          line-height: 1.1;
        }

        .stat-value .unit {
          font-size: 0.9rem;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.6);
          margin-left: 2px;
        }

        .coffee-card {
          border-color: rgba(251, 191, 36, 0.2);
          box-shadow: 0 4px 20px rgba(251, 191, 36, 0.05);
        }

        .coffee-icon {
          color: #fbbf24;
          fill: rgba(251, 191, 36, 0.1);
          width: 28px;
          height: 28px;
          filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.4));
        }

        .speed-card {
          border-color: rgba(239, 68, 68, 0.2);
        }

        .speed-icon {
          color: #ef4444;
          width: 28px;
          height: 28px;
          animation: pulse 1.5s infinite alternate;
        }

        .stat-text {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }

        /* --- SIDEBAR POWERUPS --- */
        .hud-sidebar {
          position: absolute;
          top: 94px;
          right: 24px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: 260px;
        }

        .powerup-indicator {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 12px;
          border-radius: 12px;
          animation: slideIn 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
        }

        .powerup-icon-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .shield-active .powerup-icon-wrapper {
          background-color: #22c55e;
          box-shadow: 0 0 8px rgba(34, 197, 94, 0.4);
        }

        .magnet-active .powerup-icon-wrapper {
          background-color: #f97316;
          box-shadow: 0 0 8px rgba(249, 115, 22, 0.4);
        }

        .powerup-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .powerup-name {
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.5px;
          color: #fff;
        }

        .progress-bg {
          width: 100%;
          height: 4px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 2px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 0.1s linear;
        }

        .powerup-time {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.8);
        }

        /* --- DEV SIMULATOR PANEL --- */
        .dev-tools-container {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
          margin-top: auto;
          width: 320px;
        }

        .dev-toggle-btn {
          padding: 8px 16px;
          font-size: 0.8rem;
          border-radius: 8px;
        }

        .dev-panel {
          width: 100%;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          animation: slideUp 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
        }

        .dev-panel h4 {
          font-size: 0.85rem;
          color: var(--primary-light);
          margin-bottom: 2px;
        }

        .dev-desc {
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.5);
          line-height: 1.3;
        }

        .dev-actions {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }

        .dev-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #fff;
          padding: 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-fast);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .dev-btn:hover {
          background: rgba(255, 255, 255, 0.12);
          transform: translateY(-1px);
        }

        .dev-btn.green:hover {
          background: rgba(74, 222, 128, 0.2);
          border-color: rgba(74, 222, 128, 0.4);
          color: #4ade80;
        }

        .dev-btn.yellow:hover {
          background: rgba(253, 224, 71, 0.2);
          border-color: rgba(253, 224, 71, 0.4);
          color: #fde047;
        }

        .dev-btn.orange:hover {
          background: rgba(251, 146, 60, 0.2);
          border-color: rgba(251, 146, 60, 0.4);
          color: #fb923c;
        }

        .dev-btn.purple:hover {
          background: rgba(192, 132, 252, 0.2);
          border-color: rgba(192, 132, 252, 0.4);
          color: #c084fc;
        }

        .dev-btn.red {
          grid-column: span 2;
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.2);
          color: #f87171;
        }

        .dev-btn.red:hover {
          background: rgba(239, 68, 68, 0.25);
          border-color: rgba(239, 68, 68, 0.4);
          box-shadow: 0 0 10px rgba(239, 68, 68, 0.2);
        }

        /* --- ANIMATIONS --- */
        @keyframes slideIn {
          from { transform: translateX(30px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        @keyframes pulse {
          0% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(239, 68, 68, 0.2)); }
          100% { transform: scale(1.1); filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.6)); }
        }

        @media (max-width: 768px) {
          .hud-overlay {
            padding: 16px;
          }
          .hud-header {
            gap: 8px;
          }
          .stat-card {
            padding: 6px 12px;
            min-width: auto;
          }
          .stat-value {
            font-size: 1.2rem;
          }
          .hud-sidebar {
            width: 200px;
            top: 76px;
            right: 16px;
          }
          .powerup-indicator {
            padding: 6px 10px;
          }
          .powerup-name {
            font-size: 0.65rem;
          }
          .dev-tools-container {
            width: 100%;
            max-width: 280px;
          }
        }
      `}</style>
    </div>
  );
}
