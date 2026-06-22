# Sài Gòn Rush - Technical Architecture

Tài liệu này mô tả chi tiết kiến trúc kỹ thuật của game **Sài Gòn Rush**, sử dụng thư viện React, React Three Fiber (R3F) và Vite.

---

## 1. Công nghệ sử dụng (Technology Stack)
- **Framework chính:** React v18+ (Quản lý giao diện, vòng đời components và HUD).
- **Môi trường 3D & Render:** 
  - [Three.js](https://threejs.org/) (Core WebGL Engine).
  - [React Three Fiber (R3F)](https://r3f.docs.pmnd.rs/) (React wrapper cho Three.js).
  - [@react-three/drei](https://github.com/pmndrs/drei) (Thư viện tiện ích hỗ trợ R3F như load model GLTF, camera, text 3D).
- **Trình đóng gói (Bundler):** Vite (Đảm bảo thời gian build nhanh và HMR mượt mà).
- **Quản lý trạng thái (State Management):** [Zustand](https://github.com/pmndrs/zustand) (Quản lý Game State nhẹ, hiệu năng cao, dễ truy cập cả bên trong và ngoài Game Loop của Three.js).
- **Styling:** Vanilla CSS (Giao diện phẳng HUD và màn hình Menu).

---

## 2. Cấu trúc thư mục dự án (Directory Structure)
```text
saigonrush/
├── docs/                      # Tài liệu dự án (PRD, Tech Architecture, Plan)
├── public/
│   ├── assets/                # Chứa các model 3D (.glb), hình ảnh, âm thanh
│   │   ├── models/            # shipper.glb, cafe_cup.glb, motorbike.glb, bus.glb, powerups.glb
│   │   ├── audio/             # bgm.mp3, collect.wav, crash.wav, powerup.wav
│   │   └── textures/          # Bầu trời, họa tiết đường phố (nếu có)
├── src/
│   ├── components/            # React Components thông thường (UI/HUD)
│   │   ├── HUD.jsx            # Hiển thị điểm số, lượng cà phê, thanh power-up
│   │   ├── MainMenu.jsx       # Màn hình bắt đầu game
│   │   ├── GameOverScreen.jsx # Màn hình kết thúc game & High Score
│   │   └── LoadingScreen.jsx  # Hiển thị tiến trình load assets 3D
│   ├── game/                  # R3F 3D Components
│   │   ├── GameCanvas.jsx     # Canvas chứa toàn bộ cảnh 3D
│   │   ├── Lights.jsx         # Ánh sáng và bóng đổ trong game
│   │   ├── Player.jsx         # Nhân vật Shipper và xử lý điều khiển bàn phím
│   │   ├── Road.jsx           # Các khối đường phố Sài Gòn tự động cuộn (Scrolling)
│   │   ├── Obstacles.jsx      # Quản lý và render các chướng ngại vật (xe máy, xe buýt,...)
│   │   ├── Collectibles.jsx   # Quản lý và render cà phê & power-ups
│   │   └── Effects.jsx        # Hiệu ứng hạt (particle) khi nhặt đồ/va chạm
│   ├── store/
│   │   └── useGameStore.js    # Zustand store quản lý game state toàn cục
│   ├── App.jsx                # Entry Component kết hợp Canvas và UI HUD
│   ├── index.css              # Reset CSS & Design Tokens
│   └── main.jsx               # React DOM render entry point
├── package.json
└── vite.config.js
```

---

## 3. Quản lý trạng thái Game (Game State Management)
Chúng ta sử dụng **Zustand** để tạo một store tập trung (`useGameStore.js`). Zustand cho phép cập nhật trạng thái cực nhanh (không bị re-render React không cần thiết) và có thể đọc trực tiếp giá trị trong vòng lặp game loop (`useFrame` của R3F).

### Các trạng thái chính cần quản lý:
```javascript
// store/useGameStore.js
import { create } from 'zustand';

export const useGameStore = create((set, get) => ({
  gameState: 'MENU', // MENU, PLAYING, GAMEOVER
  score: 0,
  coffeeCount: 0,
  speed: 15,          // Tốc độ chạy hiện tại (m/s)
  baseSpeed: 15,      // Tốc độ bắt đầu
  maxSpeed: 35,       // Giới hạn tốc độ tối đa
  currentLane: 0,     // Làn hiện tại của nhân vật (-1: Trái, 0: Giữa, 1: Phải)
  
  // Power-up States (thời gian còn lại tính bằng giây)
  powerups: {
    shield: 0,        // Nón Lá
    magnet: 0,        // Bánh Mì
    multiplier: 0,    // Trà Đá (nhân đôi điểm/cà phê)
  },
  
  highScore: localStorage.getItem('saigon_highscore') || 0,

  // Actions
  startGame: () => set({ gameState: 'PLAYING', score: 0, coffeeCount: 0, speed: 15, powerups: { shield: 0, magnet: 0, multiplier: 0 } }),
  endGame: () => {
    const currentHighScore = get().highScore;
    const currentScore = get().score;
    if (currentScore > currentHighScore) {
      localStorage.setItem('saigon_highscore', currentScore);
      set({ highScore: currentScore });
    }
    set({ gameState: 'GAMEOVER' });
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
      score: get().score + (increment * 50), // Thưởng thêm điểm khi ăn cà phê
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
    if (changed) set({ powerups: updated });
  },
  incrementScore: (amount) => set((state) => ({ score: Math.floor(state.score + amount) })),
}));
```

---

## 4. Thiết kế Game Loop & Hệ tọa độ 3D

### 4.1. Hệ tọa độ (Coordinate System)
- **Trục X (Ngang):** Xác định 3 làn đường chạy.
  - Làn trái: $x = -2.5$
  - Làn giữa: $x = 0.0$
  - Làn phải: $x = 2.5$
- **Trục Y (Đứng):** Chiều cao nhân vật.
  - Bình thường (chạy đất): $y = 0.0$
  - Nhảy (Jump): $y$ đi lên theo quỹ đạo parabol và rơi xuống.
  - Cúi (Slide): $y$ giữ nguyên nhưng hộp va chạm (bounding box) co ngắn lại.
- **Trục Z (Sâu):** Hướng chạy.
  - Để tránh lỗi tràn số nổi (floating-point precision) khi chạy vô tận, **Nhân vật Shipper sẽ đứng yên ở vị trí $z = 0$**.
  - Toàn bộ đường chạy (Road), chướng ngại vật (Obstacles), và vật phẩm (Collectibles) sẽ di chuyển ngược lại theo hướng trục $+Z$ với vận tốc `speed`. Khi chúng vượt quá tọa độ $z > 10$ (sau lưng shipper), chúng sẽ bị hủy hoặc tái chế lại ở phía xa ($z = -120$).

```text
       [Phía Xa: z = -120] (Khu vực sinh vật cản & cà phê)
              │
              ▼ (Di chuyển ngược lại với vận tốc 'speed')
   ┌──────┬──────┬──────┐
   │ Lane │ Lane │ Lane │
   │ Trái │ Giữa │ Phải │
   │ -2.5 │  0.0 │  2.5 │
   └──────┴──────┴──────┘
              ▲
              │
         [Shipper ở z = 0] (Đứng yên trục Z, di chuyển qua lại trục X)
              │
              ▼ (Khu vực hủy vật cản khi z > 10)
```

### 4.2. Khối đường cuộn vô tận (Infinite Scrolling Road)
Sử dụng cơ chế **Chunk Pooling** gồm 3 khối đường chạy lớn xếp nối tiếp nhau (ví dụ: mỗi khối dài $40$ đơn vị độ dài, phủ khoảng $z \in [-120, 0]$):
- Khi khối đường chạy thứ nhất trôi qua sau lưng người chơi ($z > 40$), nó sẽ được dịch chuyển ra phía sau khối đường chạy xa nhất ($z = -80$) để tạo cảm giác đường phố kéo dài vô tận.
- Mỗi khối đường chạy chứa các thành phần trang trí tĩnh bên đường như nhà cửa, cột điện, cây xanh và biển quảng cáo.

---

## 5. Phát hiện va chạm (Collision Detection)
Để tối ưu hiệu năng và không cần dùng đến engine vật lý nặng nề (như Ammo.js hay Cannon.js), game sử dụng phương pháp **Axis-Aligned Bounding Box (AABB)** kết hợp kiểm tra làn đường nhanh.

```javascript
// Hàm kiểm tra va chạm AABB đơn giản giữa Player (p) và Object (o)
function checkCollision(pBox, oBox) {
  return (
    pBox.min.x <= oBox.max.x &&
    pBox.max.x >= oBox.min.x &&
    pBox.min.y <= oBox.max.y &&
    pBox.max.y >= oBox.min.y &&
    pBox.min.z <= oBox.max.z &&
    pBox.max.z >= oBox.min.z
  );
}
```

Do các làn đường cố định, chúng ta có thể tối ưu hóa bước đầu (Broad phase) trước khi tính toán hộp va chạm 3D chi tiết:
1. **Lọc theo làn đường (X):** Chỉ kiểm tra va chạm nếu chướng ngại vật nằm trên cùng làn đường với nhân vật (hoặc đang trong quá trình chuyển làn).
2. **Lọc theo khoảng cách Z:** Chỉ tính toán va chạm khi chướng ngại vật ở rất gần shipper ($|z_{obj} - z_{player}| < 2.0$).
3. **Lọc theo độ cao (Y):** 
   - Nếu vật cản ở tầm thấp (gách hàng rong, rào chắn ngắn): nếu shipper đang nhảy (`y > 1.0`), va chạm không xảy ra.
   - Nếu vật cản ở tầm cao (dây điện): nếu shipper đang trượt (`isSliding === true`), va chạm không xảy ra.

---

## 6. Thiết kế Component trong React Three Fiber
Sơ đồ phân cấp component bên trong `GameCanvas.jsx`:

```text
GameCanvas
 splinter
  ├── CameraController (Điều khiển góc nhìn camera góc thứ 3 hơi chếch từ trên xuống)
  ├── Lights (Ánh sáng mặt trời, bóng đổ)
  ├── Skybox / Fog (Bầu trời Sài Gòn & hiệu ứng sương mù làm mờ các vật cản ở xa)
  ├── Suspense (Hiển thị LoadingScreen khi tải các file GLTF)
  │    ├── RoadManager (Tự động xoay vòng 3 khối đường chạy lớn)
  │    ├── Player (Vẽ Shipper, lắng nghe bàn phím, điều hướng làn, hoạt ảnh chạy/nhảy/trượt)
  │    ├── ObstacleManager (Sinh và cập nhật vị trí các chướng ngại vật động/tĩnh)
  │    ├── CollectibleManager (Sinh và cập nhật vị trí ly cà phê & power-ups)
  │    └── ParticleSystem (Hiệu ứng khi nhặt vật phẩm hoặc va chạm)
```

- **Quản lý hoạt ảnh (Animations):** Model shipper dạng GLTF chứa sẵn các hoạt ảnh (`idle`, `run`, `jump`, `slide`, `fall`). Sử dụng hook `useAnimations` từ `@react-three/drei` để kích hoạt và chuyển đổi mượt mà giữa các hoạt ảnh dựa trên hành động của người chơi.
