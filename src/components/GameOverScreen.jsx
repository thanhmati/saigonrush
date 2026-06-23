import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { RotateCcw, Home, Sparkles } from 'lucide-react';

export default function GameOverScreen() {
  const { score, highScore, startGame, coffeeCount } = useGameStore();

  const isNewHighScore = score >= highScore && score > 0;

  const handleBackToMenu = () => {
    useGameStore.setState({ gameState: 'MENU' });
  };

  // Generate a random order ID for the shipper receipt
  const receiptOrderId = React.useMemo(() => {
    return `SG-${Math.floor(100000 + Math.random() * 900000)}`;
  }, []);

  return (
    <div className="gameover-container">
      <div className="gameover-card-gaming gaming-slanted-card neon-border-pink">
        
        {/* Shaking Title */}
        <h2 className="gameover-title-gaming gaming-font glitch-text shake-anim">VA CHẠM RỒI!</h2>
        
        {isNewHighScore ? (
          <div className="new-record-badge-gaming gaming-font">
            <Sparkles className="sparkle-icon" size={16} />
            <span>KỶ LỤC ĐƯỜNG PHỐ MỚI!</span>
            <Sparkles className="sparkle-icon" size={16} />
          </div>
        ) : (
          <p className="gameover-subtitle-gaming">Xe đã đổ, shipper đã ngã! Hãy sửa xe chạy lại nào.</p>
        )}

        {/* Stats Showcase: Shipper Order Receipt */}
        <div className="shipper-receipt-wrapper">
          <div className="receipt-sawtooth-top" />
          <div className="shipper-receipt">
            <div className="receipt-header">
              <span className="receipt-title gaming-font">HÓA ĐƠN SHIP HÀNG</span>
              <span className="receipt-order-id">MÃ ĐƠN: {receiptOrderId}</span>
              <span className="receipt-date">NGÀY: {new Date().toLocaleDateString('vi-VN')}</span>
            </div>
            
            <div className="receipt-divider" />
            
            <div className="receipt-body">
              <div className="receipt-row">
                <span>QUÃNG ĐƯỜNG GIAO:</span>
                <span className="receipt-bold">{Math.floor(score).toLocaleString()}m</span>
              </div>
              <div className="receipt-row">
                <span>CÀ PHÊ SHIP ĐƯỢC:</span>
                <span className="receipt-bold">x{coffeeCount} Ly</span>
              </div>
              <div className="receipt-row">
                <span>PHÍ SHIP TÍNH ĐIỂM:</span>
                <span className="receipt-bold text-green">{(coffeeCount * 50).toLocaleString()} Đ</span>
              </div>
            </div>

            <div className="receipt-divider" />

            <div className="receipt-footer">
              <div className="receipt-row total-row">
                <span className="gaming-font">KỶ LỤC TÍCH LŨY:</span>
                <span className="gaming-font total-val">{highScore.toLocaleString()}m</span>
              </div>
            </div>
            
            <div className="receipt-thanks">CẢM ƠN QUÝ KHÁCH ĐÃ ỦNG HỘ!</div>
          </div>
          <div className="receipt-sawtooth-bottom" />
        </div>

        {/* Slanted Actions Buttons */}
        <div className="action-buttons-gaming">
          <button className="btn-primary-gaming replay-btn-gaming gaming-font gaming-slanted" onClick={startGame}>
            <RotateCcw size={18} style={{ transform: 'skewX(10deg)' }} />
            <span style={{ transform: 'skewX(10deg)' }}>CHƠI LẠI NGAY</span>
          </button>
          
          <button className="btn-secondary-gaming menu-btn-gaming gaming-font gaming-slanted" onClick={handleBackToMenu}>
            <Home size={18} style={{ transform: 'skewX(10deg)' }} />
            <span style={{ transform: 'skewX(10deg)' }}>VỀ MENU CHÍNH</span>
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
          background: radial-gradient(circle at center, rgba(244, 63, 94, 0.15) 0%, rgba(3, 7, 18, 0.98) 90%);
          padding: 20px;
          pointer-events: auto;
        }

        .gameover-card-gaming {
          width: 100%;
          max-width: 440px;
          padding: 35px 25px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          background: rgba(15, 23, 42, 0.94);
        }

        .gameover-title-gaming {
          font-size: 3.2rem;
          color: var(--pink-neon);
          text-shadow: 0 0 10px rgba(244, 63, 94, 0.4);
          line-height: 1.1;
        }

        .gameover-subtitle-gaming {
          color: #94a3b8;
          font-size: 0.9rem;
          margin-top: -6px;
        }

        /* Shake animation when crash */
        .shake-anim {
          animation: crash-shake 0.5s ease-out;
        }

        @keyframes crash-shake {
          0%, 100% { transform: translate(0, 0); }
          10%, 30%, 50%, 70%, 90% { transform: translate(-4px, -2px); }
          20%, 40%, 60%, 80% { transform: translate(4px, 2px); }
        }

        .new-record-badge-gaming {
          display: flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, var(--accent-neon), var(--pink-neon));
          color: #000;
          padding: 6px 16px;
          font-size: 0.9rem;
          font-weight: 900;
          box-shadow: 0 0 15px rgba(244, 63, 94, 0.4);
          transform: rotate(-2deg);
        }

        .sparkle-icon {
          animation: spin-sparkle 2.5s linear infinite;
        }

        @keyframes spin-sparkle {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* --- SHIPPER RECEIPT DESIGN --- */
        .shipper-receipt-wrapper {
          width: 95%;
          position: relative;
          filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.4));
        }

        .receipt-sawtooth-top {
          height: 8px;
          background-image: linear-gradient(135deg, transparent 4px, #f5f5f4 4px),
                            linear-gradient(225deg, transparent 4px, #f5f5f4 4px);
          background-position: 0 0;
          background-repeat: repeat-x;
          background-size: 8px 8px;
        }

        .receipt-sawtooth-bottom {
          height: 8px;
          background-image: linear-gradient(45deg, transparent 4px, #f5f5f4 4px),
                            linear-gradient(-45deg, transparent 4px, #f5f5f4 4px);
          background-position: 0 100%;
          background-repeat: repeat-x;
          background-size: 8px 8px;
        }

        .shipper-receipt {
          background: #f5f5f4;
          color: #1c1917;
          padding: 16px 20px;
          font-family: 'Courier New', Courier, monospace;
          font-size: 0.85rem;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .receipt-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          text-align: center;
        }

        .receipt-title {
          font-size: 1.15rem;
          font-weight: 900;
          color: #292524;
          border-bottom: 2px solid #292524;
          padding-bottom: 2px;
          margin-bottom: 4px;
        }

        .receipt-order-id, .receipt-date {
          font-size: 0.75rem;
          color: #78716c;
        }

        .receipt-divider {
          border-top: 1px dashed #78716c;
          width: 100%;
          margin: 4px 0;
        }

        .receipt-body {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .receipt-row {
          display: flex;
          justify-content: space-between;
          width: 100%;
        }

        .receipt-bold {
          font-weight: bold;
          color: #0c0a09;
        }

        .text-green {
          color: #166534;
        }

        .receipt-footer {
          margin: 4px 0;
        }

        .total-row {
          font-size: 0.95rem;
          font-weight: bold;
          color: #1c1917;
        }

        .total-val {
          font-size: 1.1rem;
          color: #b45309;
        }

        .receipt-thanks {
          text-align: center;
          font-size: 0.75rem;
          color: #78716c;
          margin-top: 4px;
          letter-spacing: 0.5px;
        }

        /* --- ACTION BUTTONS --- */
        .action-buttons-gaming {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 95%;
          margin-top: 10px;
        }

        .btn-primary-gaming {
          background: linear-gradient(135deg, var(--accent-neon), hsl(15, 90%, 45%));
          color: #000;
          border: 2px solid #000;
          padding: 12px;
          font-size: 1.15rem;
          cursor: pointer;
          transform: skewX(-10deg);
          box-shadow: 4px 4px 0 var(--pink-neon);
          transition: all 0.1s steps(2);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-primary-gaming:hover {
          transform: skewX(-10deg) translate(-2px, -2px);
          box-shadow: 6px 6px 0 var(--pink-neon);
        }

        .btn-primary-gaming:active {
          transform: skewX(-10deg) translate(3px, 3px);
          box-shadow: 1px 1px 0 var(--pink-neon);
        }

        .btn-secondary-gaming {
          background: #1e293b;
          color: #e2e8f0;
          border: 2px solid #000;
          padding: 10px;
          font-size: 1rem;
          cursor: pointer;
          transform: skewX(-10deg);
          box-shadow: 4px 4px 0 #000;
          transition: all 0.1s steps(2);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-secondary-gaming:hover {
          transform: skewX(-10deg) translate(-1px, -1px);
          box-shadow: 5px 5px 0 #000;
          background: #334155;
        }

        .btn-secondary-gaming:active {
          transform: skewX(-10deg) translate(3px, 3px);
          box-shadow: 1px 1px 0 #000;
        }

        @media (max-width: 480px) {
          .gameover-card-gaming {
            padding: 30px 15px;
          }
          .gameover-title-gaming {
            font-size: 2.5rem;
          }
          .shipper-receipt {
            padding: 12px 14px;
          }
        }
      `}</style>
    </div>
  );
}
