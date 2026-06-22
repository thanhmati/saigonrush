import React, { useEffect, useState } from 'react';
import { Coffee, RotateCw } from 'lucide-react';

export default function LoadingScreen({ onFinished }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Giả lập tiến trình tải assets
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          if (onFinished) onFinished();
          return 100;
        }
        // Tải ngẫu nhiên từ 5-15% mỗi bước
        return Math.min(100, prev + Math.floor(Math.random() * 12) + 4);
      });
    }, 150);

    return () => clearInterval(interval);
  }, [onFinished]);

  return (
    <div className="loading-container">
      <div className="loading-content">
        <div className="spinner-wrapper">
          <RotateCw className="spinner-icon" size={48} />
          <Coffee className="coffee-center-icon" size={24} />
        </div>

        <h3 className="loading-title">ĐANG TẢI TÀI NGUYÊN...</h3>
        <p className="loading-subtitle">Chuẩn bị xe máy, nón lá và pha cà phê sữa đá...</p>

        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>

        <span className="progress-text">{progress}%</span>
      </div>

      <style>{`
        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background-color: var(--neutral-deep);
          position: absolute;
          top: 0;
          left: 0;
          z-index: 999;
        }

        .loading-content {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 400px;
          padding: 20px;
        }

        .spinner-wrapper {
          position: relative;
          width: 80px;
          height: 80px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .spinner-icon {
          color: var(--primary);
          animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
          position: absolute;
          width: 100%;
          height: 100%;
        }

        .coffee-center-icon {
          color: #fbbf24;
          animation: bounce 1.5s ease-in-out infinite;
        }

        .loading-title {
          font-size: 1.2rem;
          color: #fff;
          margin-bottom: 6px;
          letter-spacing: 2px;
        }

        .loading-subtitle {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.4);
          margin-bottom: 28px;
        }

        .progress-bar-container {
          width: 100%;
          height: 6px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 12px;
        }

        .progress-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--primary) 0%, var(--primary-light) 50%, var(--accent) 100%);
          border-radius: 10px;
          box-shadow: 0 0 10px rgba(74, 222, 128, 0.5);
          transition: width 0.15s ease-out;
        }

        .progress-text {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 0.9rem;
          color: var(--primary-light);
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
      `}</style>
    </div>
  );
}
