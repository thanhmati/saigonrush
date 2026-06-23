import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { Play, Keyboard, Smartphone, Trophy } from 'lucide-react';
import { initAudio, playBGM } from '../utils/audioManager';

export default function MainMenu() {
  const startGame = useGameStore((state) => state.startGame);
  const highScore = useGameStore((state) => state.highScore);
  const [isTouchDevice, setIsTouchDevice] = React.useState(false);

  React.useEffect(() => {
    const checkTouch = () => {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        navigator.msMaxTouchPoints > 0
      );
    };
    setIsTouchDevice(checkTouch());
  }, []);

  const handleStart = () => {
    initAudio();
    playBGM();
    startGame();
  };

  // Format score for Saigon plate look (e.g. 12,345 -> 123.45)
  const formatPlateNumber = (num) => {
    const numStr = Math.floor(num).toString().padStart(5, '0');
    if (numStr.length <= 5) {
      return `${numStr.slice(0, 3)}.${numStr.slice(3)}`;
    }
    return `${numStr.slice(0, -2)}.${numStr.slice(-2)}`;
  };

  return (
    <div className="main-menu-container">
      <div className="menu-card gaming-slanted-card neon-border-pink">
        
        {/* Neon Title Section */}
        <div className="logo-section">
          <div className="caution-stripes top-stripe-bar" />
          <h1 className="game-title-main gaming-font">
            <span className="title-saigon neon-flicker">SÀI GÒN</span>
            <span className="title-rush glitch-text">RUSH</span>
          </h1>
          <p className="game-subtitle gaming-font">SHIPPER PHIÊU LƯU KÝ</p>
        </div>

        {/* High Score Saigon License Plate */}
        <div className="saigon-plate-wrapper">
          <div className="saigon-plate">
            <div className="plate-screws">
              <span className="screw screw-left" />
              <span className="screw screw-right" />
            </div>
            <div className="plate-top font-plate">59 - S1</div>
            <div className="plate-divider" />
            <div className="plate-bottom font-plate">
              {highScore > 0 ? formatPlateNumber(highScore) : "000.00"}
            </div>
          </div>
          <div className="plate-label gaming-font">KỶ LỤC ĐƯỜNG PHỐ (MÉT)</div>
        </div>

        {/* Play Button - Slanted and Caution Themed */}
        <button className="btn-primary start-button gaming-font gaming-slanted" onClick={handleStart}>
          <Play size={22} fill="currentColor" style={{ transform: 'skewX(10deg)' }} />
          <span style={{ transform: 'skewX(10deg)', fontSize: '1.4rem' }}>BẮT ĐẦU CHẠY</span>
        </button>

        {/* Keyboard/Touch Instructions */}
        <div className="instructions-section">
          <h3 className="instructions-title gaming-font">
            {isTouchDevice ? (
              <>
                <Smartphone size={18} className="icon-title" />
                ĐIỀU KHIỂN (VUỐT MÀN HÌNH)
              </>
            ) : (
              <>
                <Keyboard size={18} className="icon-title" />
                ĐIỀU KHIỂN BÀN PHÍM
              </>
            )}
          </h3>

          {isTouchDevice ? (
            <div className="keys-grid">
              <div className="key-item">
                <span className="touch-indicator">←</span>
                <span className="key-desc">Vuốt Trái: Tránh Trái</span>
              </div>
              <div className="key-item">
                <span className="touch-indicator">→</span>
                <span className="key-desc">Vuốt Phải: Tránh Phải</span>
              </div>
              <div className="key-item">
                <span className="touch-indicator">↑</span>
                <span className="key-desc">Vuốt Lên: Nhảy Lên</span>
              </div>
              <div className="key-item">
                <span className="touch-indicator">↓</span>
                <span className="key-desc">Vuốt Xuống: Trượt Né</span>
              </div>
            </div>
          ) : (
            <div className="keys-grid-desktop">
              <div className="control-row">
                <div className="keycaps-wrapper">
                  <span className="key-cap-gaming">A</span>
                  <span className="key-cap-gaming">←</span>
                </div>
                <span className="key-desc">Làn đường trái</span>
              </div>

              <div className="control-row">
                <div className="keycaps-wrapper">
                  <span className="key-cap-gaming">D</span>
                  <span className="key-cap-gaming">→</span>
                </div>
                <span className="key-desc">Làn đường phải</span>
              </div>

              <div className="control-row">
                <div className="keycaps-wrapper">
                  <span className="key-cap-gaming">W</span>
                  <span className="key-cap-gaming">↑</span>
                  <span className="key-cap-gaming wide-key">Space</span>
                </div>
                <span className="key-desc">Nhảy qua lô cốt, hàng rong</span>
              </div>

              <div className="control-row">
                <div className="keycaps-wrapper">
                  <span className="key-cap-gaming">S</span>
                  <span className="key-cap-gaming">↓</span>
                </div>
                <span className="key-desc">Cúi người trượt né dây điện</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .main-menu-container {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle at center, #0f172a 0%, #020617 100%);
          padding: 20px;
          pointer-events: auto;
        }

        .menu-card {
          width: 100%;
          max-width: 480px;
          padding: 40px 30px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
          background: rgba(15, 23, 42, 0.93);
          position: relative;
          overflow: hidden;
        }

        .top-stripe-bar {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 8px;
        }

        .logo-section {
          width: 100%;
          padding-top: 15px;
        }

        .game-title-main {
          display: flex;
          flex-direction: column;
          line-height: 0.95;
          margin-bottom: 8px;
        }

        .title-saigon {
          font-size: 2.8rem;
          color: #fff;
        }

        .title-rush {
          font-size: 4.8rem;
          color: var(--accent-neon);
          letter-spacing: -2px;
          transform: skewX(-10deg);
          font-style: italic;
          margin-top: -6px;
        }

        .game-subtitle {
          color: #64748b;
          letter-spacing: 5px;
          font-size: 0.85rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding: 6px 0;
          width: 80%;
          margin: 10px auto 0 auto;
        }

        /* --- SAIGON PLATE DESIGN --- */
        .saigon-plate-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.5));
        }

        .saigon-plate {
          background: #f8fafc;
          border: 4px solid #1e293b;
          border-radius: 6px;
          width: 160px;
          height: 100px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 8px;
          position: relative;
          color: #0f172a;
          box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.2);
        }

        .plate-screws {
          position: absolute;
          top: 6px;
          left: 0;
          width: 100%;
          display: flex;
          justify-content: space-between;
          padding: 0 24px;
        }

        .screw {
          width: 6px;
          height: 6px;
          background: #94a3b8;
          border-radius: 50%;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
        }

        .font-plate {
          font-family: 'Montserrat', sans-serif;
          font-weight: 800;
          letter-spacing: 0.5px;
          line-height: 1.1;
        }

        .plate-top {
          font-size: 1.5rem;
          margin-top: 6px;
          color: #1e293b;
        }

        .plate-divider {
          width: 80%;
          height: 3px;
          background: #1e293b;
          margin: 4px 0;
        }

        .plate-bottom {
          font-size: 1.8rem;
          color: #0f172a;
        }

        .plate-label {
          font-size: 0.75rem;
          color: var(--pink-neon);
          text-shadow: 0 0 8px rgba(244, 63, 94, 0.3);
          font-weight: bold;
        }

        /* --- PLAY BUTTON --- */
        .start-button {
          width: 85%;
          height: 56px;
          background: linear-gradient(135deg, var(--accent-neon), hsl(15, 95%, 45%));
          border: 3px solid #000;
          box-shadow: 6px 6px 0px var(--pink-neon);
          color: #000;
          transition: all 0.15s steps(2);
          transform: skewX(-10deg);
          border-radius: 0;
          cursor: pointer;
        }

        .start-button:hover {
          transform: skewX(-10deg) translate(-2px, -2px);
          box-shadow: 8px 8px 0px var(--pink-neon);
          background: linear-gradient(135deg, var(--accent-light), var(--accent-neon));
        }

        .start-button:active {
          transform: skewX(-10deg) translate(4px, 4px);
          box-shadow: 2px 2px 0px var(--pink-neon);
        }

        /* --- INSTRUCTIONS SECTION --- */
        .instructions-section {
          width: 100%;
          border-top: 1px dashed rgba(255, 255, 255, 0.12);
          padding-top: 20px;
          text-align: left;
        }

        .instructions-title {
          font-size: 0.95rem;
          color: #94a3b8;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .icon-title {
          color: var(--primary-neon);
        }

        .keys-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .key-item {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.02);
          padding: 8px 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .touch-indicator {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          background: var(--primary-neon);
          color: #000;
          font-weight: 900;
          font-size: 1rem;
          border-radius: 4px;
        }

        .keys-grid-desktop {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .control-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.01);
          padding: 6px 12px;
          border-left: 2px solid rgba(255, 255, 255, 0.1);
        }

        .keycaps-wrapper {
          display: flex;
          gap: 6px;
        }

        /* 3D Mechanical Keycaps */
        .key-cap-gaming {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 28px;
          height: 28px;
          background: #334155;
          border: 1px solid #475569;
          border-bottom: 4px solid #1e293b;
          border-radius: 4px;
          font-size: 0.8rem;
          font-weight: 800;
          color: #f1f5f9;
          font-family: var(--font-display);
          padding: 0 6px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }

        .key-cap-gaming.wide-key {
          min-width: 60px;
        }

        .key-desc {
          font-size: 0.85rem;
          color: #cbd5e1;
        }

        @media (max-width: 480px) {
          .menu-card {
            padding: 30px 20px;
          }
          .title-saigon {
            font-size: 2.2rem;
          }
          .title-rush {
            font-size: 3.8rem;
          }
          .keys-grid {
            grid-template-columns: 1fr;
          }
          .saigon-plate {
            width: 140px;
            height: 90px;
          }
          .plate-top {
            font-size: 1.3rem;
          }
          .plate-bottom {
            font-size: 1.6rem;
          }
        }
      `}</style>
    </div>
  );
}
