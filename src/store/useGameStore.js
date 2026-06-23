import { create } from 'zustand';
import { initAudio, playBGM, stopBGM } from '../utils/audioManager';

export const useGameStore = create((set, get) => ({
  gameState: 'MENU', // 'MENU', 'PLAYING', 'GAMEOVER'
  score: 0,
  coffeeCount: 0,
  speed: 15,          // Tốc độ chạy hiện tại (m/s)
  baseSpeed: 15,      // Tốc độ bắt đầu
  maxSpeed: 35,       // Giới hạn tốc độ tối đa
  currentLane: 0,     // Làn hiện tại của nhân vật (-1: Trái, 0: Giữa, 1: Phải)
  
  // Power-up States (thời gian còn lại tính bằng giây)
  powerups: {
    shield: 0,        // Nón Lá (Shield)
    magnet: 0,        // Bánh Mì (Magnet)
    multiplier: 0,    // Trà Đá (Double multiplier)
  },
  
  highScore: parseInt(localStorage.getItem('saigon_highscore') || '0', 10),
  lastStartTime: 0,

  // Actions
  startGame: () => {
    initAudio();
    playBGM();
    set({
      gameState: 'PLAYING',
      score: 0,
      coffeeCount: 0,
      speed: 15,
      currentLane: 0,
      lastStartTime: Date.now(),
      powerups: {
        shield: 0,
        magnet: 0,
        multiplier: 0
      }
    });
  },
  
  endGame: () => {
    stopBGM();
    const currentHighScore = get().highScore;
    const currentScore = get().score;
    if (currentScore > currentHighScore) {
      localStorage.setItem('saigon_highscore', currentScore.toString());
      set({ highScore: currentScore });
    }
    set({ gameState: 'GAMEOVER', speed: 0 });
  },
  
  collectCoffee: () => {
    const isMultiplier = get().powerups.multiplier > 0;
    const increment = isMultiplier ? 2 : 1;
    const newCoffeeCount = get().coffeeCount + increment;
    
    // Tăng tốc độ dựa trên lượng cà phê thu thập (cứ 10 ly tăng 1.5 m/s)
    const newSpeed = Math.min(
      get().baseSpeed + Math.floor(newCoffeeCount / 10) * 1.5,
      get().maxSpeed
    );
    
    set({ 
      coffeeCount: newCoffeeCount,
      score: get().score + (increment * 50), // Thưởng thêm 50 điểm mỗi ly cà phê
      speed: newSpeed
    });
  },
  
  activatePowerUp: (type, duration) => {
    set((state) => ({
      powerups: { ...state.powerups, [type]: duration }
    }));
  },
  
  tickPowerUps: (deltaTime) => {
    const { powerups } = get();
    const updated = {};
    let changed = false;
    for (const key in powerups) {
      if (powerups[key] > 0) {
        updated[key] = Math.max(0, powerups[key] - deltaTime);
        changed = true;
      } else {
        updated[key] = 0;
      }
    }
    if (changed) {
      set({ powerups: updated });
    }
  },
  
  incrementScore: (amount) => {
    set((state) => ({
      score: Math.floor(state.score + amount)
    }));
  },

  setLane: (lane) => {
    set({ currentLane: lane });
  }
}));
