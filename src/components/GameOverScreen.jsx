import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { RotateCcw, Home, Trophy, Sparkles, Coffee } from 'lucide-react';

export default function GameOverScreen() {
  const { score, highScore, startGame, coffeeCount } = useGameStore();

  const isNewHighScore = score >= highScore && score > 0;

  const handleBackToMenu = () => {
    useGameStore.setState({ gameState: 'MENU' });
  };

  return (
    <div className="gameover-container">
      <div className="glass-panel gameover-card hover-float glow-orange-panel">
        <h2 className="gameover-title">VA CHẠM RỒI!</h2>
        
        {isNewHighScore ? (
          <div className="new-record-badge">
            <Sparkles className="sparkle-icon" size={18} />
            <span>KỶ LỤC MỚI THIẾT LẬP!</span>
            <Sparkles className="sparkle-icon" size={18} />
          </div>
        ) : (
          <p className="gameover-subtitle">Bạn đã rất nỗ lực trên đường phố!</p>
        )}

        <div className="stats-showcase">
          <div className="stat-row">
            <span className="label">QUÃNG ĐƯỜNG CHẠY:</span>
            <span className="value primary-text">{Math.floor(score).toLocaleString()}m</span>
          </div>

          <div className="stat-row">
            <span className="label">CÀ PHÊ ĐÃ THU THẬP:</span>
            <span className="value coffee-text">
              <Coffee size={16} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
              {coffeeCount} ly
            </span>
          </div>

          <div className="stat-row border-top">
            <span className="label">
              <Trophy size={16} className="trophy-icon" style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
              KỶ LỤC CỦA BẠN:
            </span>
            <span className="value gold-text">{highScore.toLocaleString()}m</span>
          </div>
        </div>

        <div className="action-buttons">
          <button className="btn-primary replay-btn" onClick={startGame}>
            <RotateCcw size={18} />
            CHƠI LẠI
          </button>
          
          <button className="btn-secondary menu-btn" onClick={handleBackToMenu}>
            <Home size={18} />
            TRỞ VỀ MENU
          </button>
        </div>
      </div>

      <style>{`
        .gameover-container {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle at center, rgba(239, 68, 68, 0.15) 0%, rgba(15, 23, 42, 0.96) 80%);
          padding: 20px;
          pointer-events: auto;
        }

        .gameover-card {
          width: 100%;
          max-width: 480px;
          padding: 40px 30px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          border-color: rgba(239, 68, 68, 0.25);
        }

        .gameover-title {
          font-size: 2.5rem;
          background: linear-gradient(135deg, #f87171, #ef4444);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 10px rgba(239, 68, 68, 0.2);
        }

        .gameover-subtitle {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.95rem;
        }

        .new-record-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, rgba(251, 191, 36, 0.2), rgba(245, 158, 11, 0.2));
          border: 1px solid rgba(251, 191, 36, 0.4);
          color: #f59e0b;
          padding: 8px 20px;
          border-radius: 50px;
          font-size: 0.9rem;
          font-weight: 800;
          letter-spacing: 1px;
          box-shadow: 0 0 15px rgba(251, 191, 36, 0.15);
          animation: pulse-glow 2s infinite alternate;
        }

        .sparkle-icon {
          animation: spin 3s linear infinite;
        }

        .stats-showcase {
          width: 100%;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .stat-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.95rem;
        }

        .stat-row.border-top {
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          padding-top: 12px;
          margin-top: 4px;
        }

        .stat-row .label {
          color: rgba(255, 255, 255, 0.5);
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .stat-row .value {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.25rem;
        }

        .primary-text {
          color: var(--primary-light);
        }

        .coffee-text {
          color: #fbbf24;
        }

        .gold-text {
          color: #fbbf24;
          text-shadow: 0 0 8px rgba(251, 191, 36, 0.2);
        }

        .action-buttons {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
          margin-top: 8px;
        }

        .replay-btn {
          width: 100%;
          justify-content: center;
          padding: 14px;
          box-shadow: var(--shadow-md), 0 0 15px rgba(239, 68, 68, 0.3);
          background: linear-gradient(135deg, #ef4444, #b91c1c);
        }

        .replay-btn:hover {
          box-shadow: var(--shadow-lg), 0 0 25px rgba(239, 68, 68, 0.5);
        }

        .menu-btn {
          width: 100%;
          justify-content: center;
          padding: 12px;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse-glow {
          0% { box-shadow: 0 0 10px rgba(251, 191, 36, 0.1); }
          100% { box-shadow: 0 0 20px rgba(251, 191, 36, 0.3); }
        }

        @media (max-width: 480px) {
          .gameover-card {
            padding: 30px 20px;
          }
          .gameover-title {
            font-size: 2rem;
          }
        }
      `}</style>
    </div>
  );
}
