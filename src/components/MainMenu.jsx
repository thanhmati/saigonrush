import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { Play, Trophy, Keyboard, Smartphone } from 'lucide-react';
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

  return (
    <div className="main-menu-container">
      <div className="glass-panel menu-card hover-float">
        <div className="logo-section">
          <h1 className="game-title">SÀI GÒN RUSH</h1>
          <p className="game-subtitle">Shipper Phiêu Lưu Ký</p>
        </div>

        <div className="highscore-badge">
          <Trophy className="icon trophy-icon" />
          <span>KỶ LỤC: <strong>{highScore.toLocaleString()}</strong>m</span>
        </div>

        <button className="btn-primary start-button" onClick={handleStart}>
          <Play size={20} fill="currentColor" />
          BẮT ĐẦU CHẠY
        </button>

        <div className="instructions-section">
          <h3>
            {isTouchDevice ? (
              <>
                <Smartphone size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                Hướng dẫn điều khiển (Vuốt màn hình)
              </>
            ) : (
              <>
                <Keyboard size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                Hướng dẫn điều khiển
              </>
            )}
          </h3>
          {isTouchDevice ? (
            <div className="keys-grid">
              <div className="key-item">
                <span className="key-cap">←</span>
                <span className="key-desc">Vuốt Trái: Làn Trái</span>
              </div>
              <div className="key-item">
                <span className="key-cap">→</span>
                <span className="key-desc">Vuốt Phải: Làn Phải</span>
              </div>
              <div className="key-item">
                <span className="key-cap">↑</span>
                <span className="key-desc">Vuốt Lên: Nhảy</span>
              </div>
              <div className="key-item">
                <span className="key-cap">↓</span>
                <span className="key-desc">Vuốt Xuống: Trượt</span>
              </div>
            </div>
          ) : (
            <div className="keys-grid">
              <div className="key-item">
                <span className="key-cap">A</span>
                <span className="key-cap">←</span>
                <span className="key-desc">Làn Trái</span>
              </div>
              <div className="key-item">
                <span className="key-cap">D</span>
                <span className="key-cap">→</span>
                <span className="key-desc">Làn Phải</span>
              </div>
              <div className="key-item">
                <span className="key-cap">W</span>
                <span className="key-cap">↑</span>
                <span className="key-desc">Nhảy Lên</span>
              </div>
              <div className="key-item">
                <span className="key-cap">S</span>
                <span className="key-cap">↓</span>
                <span className="key-desc">Trượt Xuống</span>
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
          background: radial-gradient(circle at center, rgba(16, 185, 129, 0.1) 0%, rgba(15, 23, 42, 0.95) 80%);
          padding: 20px;
          pointer-events: auto;
        }

        .menu-card {
          width: 100%;
          max-width: 500px;
          padding: 40px 30px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 28px;
        }

        .game-title {
          font-size: 3rem;
          margin-bottom: 4px;
        }

        .game-subtitle {
          font-family: var(--font-sans);
          font-weight: 500;
          color: var(--primary-light);
          letter-spacing: 4px;
          font-size: 0.9rem;
          text-transform: uppercase;
          text-shadow: 0 0 8px rgba(74, 222, 128, 0.4);
        }

        .highscore-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(251, 191, 36, 0.1);
          border: 1px solid rgba(251, 191, 36, 0.25);
          color: #fbbf24;
          padding: 8px 18px;
          border-radius: 50px;
          font-size: 0.95rem;
          font-weight: 600;
          letter-spacing: 0.5px;
          box-shadow: 0 4px 12px rgba(251, 191, 36, 0.05);
        }

        .trophy-icon {
          animation: float 2s ease-in-out infinite;
        }

        .start-button {
          width: 80%;
          justify-content: center;
          padding: 16px;
        }

        .instructions-section {
          width: 100%;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          padding-top: 24px;
          text-align: left;
        }

        .instructions-section h3 {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 16px;
          text-transform: none;
          letter-spacing: 0.5px;
          display: flex;
          align-items: center;
        }

        .keys-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .key-item {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          padding: 8px 12px;
          border-radius: 8px;
        }

        .key-cap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 26px;
          height: 26px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-bottom-width: 3px;
          border-radius: 4px;
          font-size: 0.85rem;
          font-weight: 700;
          color: #fff;
          font-family: var(--font-display);
        }

        .key-desc {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.8);
          margin-left: 4px;
        }

        @media (max-width: 480px) {
          .menu-card {
            padding: 30px 20px;
          }
          .game-title {
            font-size: 2.2rem;
          }
          .keys-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
