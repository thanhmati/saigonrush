import React, { useEffect, useState } from 'react';

const LOADING_STATUS_TEXTS = [
  "Đang nổ máy xe Cub cũ...",
  "Đang đổ 20k xăng A95...",
  "Đang gài quai nón bảo hiểm...",
  "Đang buộc thun chằng thùng hàng...",
  "Đang pha ly cà phê sữa đá đặc biệt...",
  "Đang tra bản đồ né kẹt xe ngã tư...",
  "Đang lách qua rào chắn lô cốt...",
  "Đang bật xi nhan xin đường...",
  "Đang chuẩn bị tinh thần lội nước triều cường..."
];

export default function LoadingScreen({ onFinished }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState(LOADING_STATUS_TEXTS[0]);

  useEffect(() => {
    // Giả lập tiến trình tải assets
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          if (onFinished) onFinished();
          return 100;
        }
        // Tải ngẫu nhiên từ 4-12% mỗi bước
        return Math.min(100, prev + Math.floor(Math.random() * 9) + 4);
      });
    }, 120);

    return () => clearInterval(interval);
  }, [onFinished]);

  // Thay đổi status text dựa trên % progress
  useEffect(() => {
    const index = Math.min(
      LOADING_STATUS_TEXTS.length - 1,
      Math.floor((progress / 100) * LOADING_STATUS_TEXTS.length)
    );
    setStatusText(LOADING_STATUS_TEXTS[index]);
  }, [progress]);

  return (
    <div className="loading-container">
      <div className="loading-content gaming-slanted-card neon-border-green">
        <div className="wheel-loader-wrapper">
          <svg className="motor-wheel" viewBox="0 0 100 100" width="90" height="90">
            {/* Lốp xe ngoài */}
            <circle cx="50" cy="50" r="44" stroke="#1e293b" strokeWidth="8" fill="none" />
            <circle cx="50" cy="50" r="40" stroke="var(--primary-neon)" strokeWidth="3" fill="none" />
            
            {/* Căm xe (Spokes) */}
            <g className="wheel-spokes">
              <line x1="50" y1="10" x2="50" y2="90" stroke="var(--primary-neon)" strokeWidth="2" />
              <line x1="10" y1="50" x2="90" y2="50" stroke="var(--primary-neon)" strokeWidth="2" />
              <line x1="22" y1="22" x2="78" y2="78" stroke="var(--primary-neon)" strokeWidth="1.5" />
              <line x1="22" y1="82" x2="78" y2="18" stroke="var(--primary-neon)" strokeWidth="1.5" />
            </g>
            
            {/* Trục bánh xe (Hub) */}
            <circle cx="50" cy="50" r="12" fill="#0f172a" stroke="var(--accent-neon)" strokeWidth="3" />
            <circle cx="50" cy="50" r="4" fill="var(--pink-neon)" />
          </svg>
          <div className="wheel-particles">
            <span className="spark spark-1" />
            <span className="spark spark-2" />
            <span className="spark spark-3" />
          </div>
        </div>

        <h3 className="loading-title gaming-font glitch-text">ĐANG TẢI DỮ LIỆU</h3>
        
        <div className="status-badge">
          <span className="status-text">{statusText}</span>
        </div>

        <div className="progress-bar-outer">
          <div className="progress-bar-segmented" style={{ width: `${progress}%` }} />
        </div>

        <span className="progress-value-text gaming-font">{progress}%</span>
      </div>

      <style>{`
        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle at center, #1e1b4b 0%, #030712 100%);
          position: absolute;
          top: 0;
          left: 0;
          z-index: 999;
        }

        .loading-content {
          background: rgba(15, 23, 42, 0.9);
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 90%;
          max-width: 440px;
          padding: 40px 30px;
        }

        .wheel-loader-wrapper {
          position: relative;
          margin-bottom: 24px;
          filter: drop-shadow(0 0 15px rgba(34, 197, 94, 0.4));
        }

        .motor-wheel {
          animation: spin 0.8s linear infinite;
        }

        .wheel-particles {
          position: absolute;
          bottom: -4px;
          left: 50%;
          transform: translateX(-50%);
          width: 80px;
          height: 10px;
        }

        .spark {
          position: absolute;
          background: var(--accent-neon);
          border-radius: 50%;
          opacity: 0;
        }

        .spark-1 {
          width: 6px;
          height: 6px;
          left: 20%;
          animation: sparks-fly 0.4s infinite linear;
        }

        .spark-2 {
          width: 4px;
          height: 4px;
          left: 50%;
          animation: sparks-fly 0.3s infinite linear 0.1s;
        }

        .spark-3 {
          width: 5px;
          height: 5px;
          left: 80%;
          animation: sparks-fly 0.5s infinite linear 0.2s;
        }

        @keyframes sparks-fly {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(-30px, 15px) scale(0.2); opacity: 0; }
        }

        .loading-title {
          font-size: 2.2rem;
          color: #fff;
          margin-bottom: 12px;
          letter-spacing: 3px;
          text-shadow: 0 0 10px rgba(255, 255, 255, 0.2);
        }

        .status-badge {
          background: rgba(255, 255, 255, 0.03);
          border-left: 3px solid var(--accent-neon);
          padding: 8px 16px;
          width: 100%;
          margin-bottom: 28px;
          min-height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .status-text {
          font-size: 0.9rem;
          color: #94a3b8;
          font-weight: 500;
        }

        .progress-bar-outer {
          width: 100%;
          height: 14px;
          background: rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 2px;
          margin-bottom: 12px;
          position: relative;
          overflow: hidden;
        }

        .progress-bar-segmented {
          height: 100%;
          background-image: repeating-linear-gradient(
            90deg,
            var(--primary-neon),
            var(--primary-neon) 8px,
            transparent 8px,
            transparent 12px
          );
          box-shadow: 0 0 8px rgba(34, 197, 94, 0.5);
          transition: width 0.15s ease-out;
        }

        .progress-value-text {
          font-size: 1.8rem;
          color: var(--primary-neon);
          text-shadow: 0 0 8px rgba(34, 197, 94, 0.3);
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
