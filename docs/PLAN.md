# Sài Gòn Rush - Kế hoạch triển khai (Project Implementation Plan)

Tài liệu này vạch ra lộ trình phát triển game **Sài Gòn Rush** theo từng giai đoạn (Phase) từ chuẩn bị môi trường, lập trình gameplay cốt lõi, tích hợp tài nguyên đồ họa cho đến tối ưu hiệu năng dưới dạng checklist chi tiết.

---

## Lộ trình tổng quan các Phase
```mermaid
gantt
    title Lộ trình triển khai Sài Gòn Rush
    dateFormat  YYYY-MM-DD
    section Phase 1: Setup & Assets
    Khởi tạo dự án & Sắp xếp Assets  :active, p1, 2026-06-23, 3d
    section Phase 2: Core Gameplay
    Player Controller & Infinite Road :p2, after p1, 4d
    section Phase 3: Spawning & Progression
    Hệ thống Spawner & Tăng tốc độ   :p3, after p2, 4d
    section Phase 4: Collision & Game Over
    Va chạm AABB & Trạng thái Game Over:p4, after p3, 3d
    section Phase 5: Power-ups & UI
    HUD, Power-ups & Giao diện game  :p5, after p4, 4d
    section Phase 6: FX, Audio & Polish
    Hiệu ứng hạt, Âm thanh & Tối ưu  :p6, after p5, 3d
    section Phase 7: Mobile Support
    Hỗ trợ di động & Thao tác vuốt/touch :p7, after p6, 3d
    section Phase 8: GLB Model Integration
    Thay thế Procedural Models bằng file .glb :p8, after p7, 5d
    section Phase 9: UI Gaming Redesign
    Thiết kế lại giao diện người dùng :p9, after p8, 4d
    section Phase 10: Saigon Street Fever & Shop
    Cơn sốt đường phố & Nâng cấp Shipper :p10, after p9, 6d
```

---

## Chi tiết các Giai đoạn & Checklist Nhiệm vụ cụ thể

### Phase 1: Khởi tạo dự án & Chuẩn bị tài nguyên (Setup & Assets)
**Mục tiêu:** Thiết lập cấu trúc dự án React + Vite, cài đặt thư viện cần thiết và chuẩn bị các mô hình 3D (GLTF/GLB) hoặc các mô hình hình khối cơ bản (primitives) để bắt đầu.

- [x] **Task 1.1: Khởi tạo dự án và cài đặt thư viện**
  - [x] Khởi tạo dự án React + Vite: `npm create vite@latest saigonrush -- --template react` (hoặc khởi tạo trực tiếp trong thư mục hiện tại).
  - [x] Cài đặt các dependencies cần thiết: `npm install three @react-three/fiber @react-three/drei zustand lucide-react`.
  - [x] Kiểm tra chạy thử dev server `npm run dev` để đảm bảo môi trường ban đầu ổn định.
- [x] **Task 1.2: Xây dựng cấu trúc thư mục**
  - [x] Tạo cấu trúc thư mục gồm: `src/components`, `src/game`, `src/store`, `public/assets/models`, `public/assets/audio`.
  - [x] Cấu hình file `src/index.css` để reset CSS và thiết lập các biến màu sắc (Tokens) cho giao diện.
- [x] **Task 1.3: Quản lý Assets 3D & Âm thanh**
  - [x] Chuẩn bị các mô hình 3D (GLTF/GLB) hoặc tạo các đối tượng hình học cơ bản (placeholder primitives như Box, Cylinder, Sphere) để vẽ nhân vật và vật cản tạm thời.
  - [x] Sắp xếp các file mô hình vào thư mục `public/assets/models/`.
  - [x] Thu thập các tệp tin âm thanh (BGM, SFX) và lưu vào `public/assets/audio/`.
- [x] **Task 1.4: Khởi tạo Zustand Game Store**
  - [x] Viết file `src/store/useGameStore.js` để định nghĩa cấu trúc dữ liệu lưu trữ game state.
  - [x] Triển khai các trạng thái lõi: `gameState` (`'MENU'`, `'PLAYING'`, `'GAMEOVER'`), `score`, `coffeeCount`, `speed`.
  - [x] Triển khai các basic actions: `startGame()`, `endGame()`, `collectCoffee()`, `incrementScore()`.

*Tiêu chí nghiệm thu Phase 1:* Dự án chạy không lỗi, các file thư mục được sắp xếp đúng chuẩn, Zustand store hoạt động đúng thiết kế.

---

### Phase 2: Xây dựng nhân vật & Đường chạy vô chậm (Core Movement & Road)
**Mục tiêu:** Tạo nhân vật chính di chuyển qua lại trên 3 làn đường và hệ thống đường phố tự động cuộn dài vô tận.

- [x] **Task 2.1: Thiết lập Camera & Ánh sáng 3D**
  - [x] Viết component `GameCanvas.jsx` chứa R3F `<Canvas>` cấu hình góc camera thứ 3 hơi chếch từ trên xuống (`fov: 60`, vị trí camera khoảng `[0, 4, 7]`).
  - [x] Viết component `Lights.jsx` cấu hình `AmbientLight` (ánh sáng môi trường) và `DirectionalLight` (ánh sáng chiếu xiên tạo bóng đổ động).
- [x] **Task 2.2: Lập trình Player Controller (Shipper)**
  - [x] Tạo component `Player.jsx` để vẽ shipper (hoặc khối hộp placeholder).
  - [x] Lắng nghe phím bấm: `A`/`ArrowLeft` để chuyển làn trái, `D`/`ArrowRight` để chuyển làn phải.
  - [x] Sử dụng hàm `MathUtils.lerp` trong `useFrame` để tạo chuyển động chuyển làn mượt mà dọc trục X giữa các tọa độ $x = -2.5, 0.0, 2.5$.
  - [x] Lập trình cơ chế Nhảy (Jump): Nhấn `W` hoặc `Space`, tăng dần tọa độ Y theo phương trình trọng lực Parabol và rơi về $y = 0$.
  - [x] Lập trình cơ chế Cúi (Slide): Nhấn `S` hoặc `ArrowDown`, co ngắn chiều cao của hộp va chạm (bounding box) trong 1 giây rồi hồi phục lại.
- [x] **Task 2.3: Xây dựng đường chạy cuộn vô tận (Road Manager)**
  - [x] Tạo component `Road.jsx` chứa mặt đường, vỉa hè và các vật trang trí hai bên đường (nhà cửa, cột điện, cây xanh).
  - [x] Tạo component `RoadManager.jsx` quản lý mảng gồm 3 khối đường chạy xếp nối tiếp nhau (mỗi khối dài 40 đơn vị).
  - [x] Di chuyển các khối đường ngược về phía $+Z$ dựa trên tốc độ game `speed` của store. Khi một khối vượt quá $z > 40$, dịch chuyển vị trí của nó ra sau cùng đường chạy ($z = -80$).

*Tiêu chí nghiệm thu Phase 2:* Người chơi dùng phím di chuyển mượt mà giữa 3 làn đường, có thể nhảy và trượt. Đường chạy cuộn liên tục tạo cảm giác nhân vật đang chạy tiến về phía trước.

---

### Phase 3: Hệ thống sinh vật cản & Cơ chế tăng tốc (Spawning & Progression)
**Mục tiêu:** Tự động sinh ngẫu nhiên chướng ngại vật và ly cà phê sữa đá, tăng tốc độ game theo tiến trình.

- [x] **Task 3.1: Viết bộ quản lý chướng ngại vật (Obstacle Manager)**
  - [x] Tạo component `ObstacleManager.jsx` quản lý danh sách các chướng ngại vật đang kích hoạt trên màn hình.
  - [x] Sinh chướng ngại vật ngẫu nhiên ở khoảng cách xa ($z = -120$) trên một trong ba làn đường. Các loại vật cản: Xe máy (tĩnh/động), xe buýt (động chạy ngược chiều), xe hàng rong, rào chắn công trình.
  - [x] Đảm bảo thuật toán sinh không chặn cả 3 làn đường cùng lúc để người chơi luôn có lối thoát.
  - [x] Hủy các chướng ngại vật khi chúng di chuyển vượt qua người chơi ($z > 10$).
- [x] **Task 3.2: Viết bộ quản lý vật phẩm (Collectible Manager)**
  - [x] Tạo component `CollectibleManager.jsx` để tự động sinh ly cà phê sữa đá.
  - [x] Sinh cà phê theo các nhóm đường dẫn (ví dụ: chuỗi 3-5 ly thẳng hàng, hoặc hình vòng cung hướng lên buộc người chơi nhảy để thu thập).
  - [x] Sinh ngẫu nhiên các vật phẩm bổ trợ (Power-ups) với tỷ lệ xuất hiện thấp.
- [x] **Task 3.3: Cơ chế tăng tốc độ khó (Game Progression)**
  - [x] Cập nhật Zustand store để mỗi khi người chơi thu thập cà phê, giá trị `speed` tăng dần dựa trên tổng lượng cà phê (cứ mỗi 10 ly tăng thêm $1.5\text{ m/s}$).
  - [x] Áp dụng giới hạn tốc độ tối đa $V_{max} = 35\text{ m/s}$ để giữ trò chơi ở mức độ kiểm soát được.

*Tiêu chí nghiệm thu Phase 3:* Game tự động sinh vật cản và ly cà phê sữa đá ở các làn đường. Tốc độ game cuộn nhanh dần khi ăn được nhiều cà phê, tăng thử thách rõ rệt.

---

### Phase 4: Tính toán va chạm & Vòng lặp kết thúc game (Collisions & Game Over)
**Mục tiêu:** Phát hiện va chạm chính xác bằng hộp bao AABB và triển khai trạng thái Game Over.

- [x] **Task 4.1: Định nghĩa Hộp va chạm ẩn (Bounding Boxes)**
  - [x] Gán đối tượng `Box3` hoặc tính toán kích thước bao quanh (AABB) cho Player, mỗi vật cản đang kích hoạt, và các ly cà phê trên scene.
- [x] **Task 4.2: Xử lý va chạm trong Game Loop**
  - [x] Tại mỗi frame (`useFrame`), duyệt qua danh sách các vật cản và vật phẩm ở gần nhân vật (lọc nhanh theo trục X và Z để tối ưu hiệu năng).
  - [x] Kiểm tra va chạm:
    - [x] **Va chạm cà phê:** Cộng điểm, tăng số lượng cà phê trong store, phát âm thanh nhặt đồ và ẩn ly cà phê khỏi scene.
    - [x] **Va chạm chướng ngại vật:**
      - [x] Nếu khiên bảo vệ (Nón Lá) đang kích hoạt: Hủy trạng thái khiên của player, phá hủy vật cản đó và tiếp tục chạy.
      - [x] Nếu không có khiên: Gọi action `endGame()`, đổi trạng thái game sang `'GAMEOVER'`, phát hoạt ảnh va chạm (Shipper bị ngã).
- [x] **Task 4.3: Lưu trữ kỷ lục High Score**
  - [x] Triển khai lưu điểm cao nhất vào Local Storage trong action `endGame()`.
  - [x] Đồng bộ giá trị kỷ lục này với store khi khởi động game.

*Tiêu chí nghiệm thu Phase 4:* Người chơi va chạm vật cản sẽ chuyển sang trạng thái Game Over và shipper ngã. Nhặt cà phê làm tăng điểm số và biến mất. Điểm cao được lưu giữ lại sau mỗi lần tải lại trang.

---

### Phase 5: Giao diện HUD & Tích hợp Power-ups
**Mục tiêu:** Thiết kế giao diện phẳng đè lên màn hình Canvas 3D và hoàn thiện cơ chế Power-ups.

- [x] **Task 5.1: Thiết kế giao diện phẳng (React HTML UI)**
  - [x] **Màn hình chính (MainMenu.jsx):** Tên game "SÀI GÒN RUSH", hiển thị High Score, nút bấm "BẮT ĐẦU CHẠY", hướng dẫn điều khiển (A/D để né, W để nhảy, S để trượt).
  - [x] **Màn hình HUD (HUD.jsx):** Hiển thị điểm số hiện tại, số cà phê thu thập được, và thanh tiến trình đếm ngược giây của các power-up đang hoạt động.
  - [x] **Màn hình kết thúc (GameOverScreen.jsx):** Điểm số đạt được, thông báo Kỷ lục mới, nút bấm "CHƠI LẠI".
- [x] **Task 5.2: Triển khai các tính năng Power-ups**
  - [x] **Nón Lá (Khiên bảo vệ):** Khi ăn vật phẩm, thiết lập thời gian bảo vệ 10 giây trong store. Vẽ thêm một vòng tròn năng lượng mờ hoặc mô hình nón lá nhỏ tự xoay trên đầu shipper.
  - [x] **Bánh Mì (Nam châm hút cà phê):** Khi kích hoạt (15 giây), viết logic tự động dịch chuyển (lerp) vị trí ly cà phê ở gần (khoảng cách $z < 25$) về tọa độ của shipper trên mỗi khung hình.
  - [x] **Trà Đá (Nhân đôi cà phê):** Khi kích hoạt (12 giây), nhân đôi số cà phê nhận được khi ăn và tăng tốc độ nhân điểm số cơ bản.

*Tiêu chí nghiệm thu Phase 5:* HUD và các Menu hiển thị đẹp mắt, trực quan. Nhặt các vật phẩm Power-ups kích hoạt đúng hiệu ứng đồ họa và tính năng phụ trợ.

---

### Phase 6: Hiệu ứng đặc biệt, Âm thanh & Tối ưu hóa (FX, Audio & Polish)
**Mục tiêu:** Tăng tính sinh động cho game qua âm thanh, hiệu ứng hạt và tối ưu hiệu năng chạy ổn định 60 FPS.

- [x] **Task 6.1: Tích hợp hiệu ứng hình ảnh sinh động (FX)**
  - [x] Tạo hiệu ứng hạt (particle system) nhỏ phát sáng bay ra khi ăn cà phê hoặc nhặt được power-up.
  - [x] Tạo hiệu ứng khói bụi bốc lên từ dưới chân shipper khi thực hiện hành động trượt (Slide) trên đường nhựa.
- [x] **Task 6.2: Lồng ghép âm thanh (Sound Design)**
  - [x] Phát nhạc nền BGM vui tươi, sôi động khi trạng thái game chuyển sang `'PLAYING'`.
  - [x] Tích hợp các âm thanh SFX ngắn: Tiếng nhảy, tiếng trượt, tiếng "tink" khi nhặt cà phê, tiếng kích hoạt power-up và âm thanh va chạm mạnh khi game over.
- [x] **Task 6.3: Tối ưu hóa hiệu năng game**
  - [x] Áp dụng cơ chế **Object Pooling** cho các đối tượng vật cản và ly cà phê để tái sử dụng chúng, tránh việc cấp phát/giải phóng bộ nhớ liên tục gây giật khung hình (Garbage Collection).
  - [x] Nén tối đa dung lượng các mô hình 3D GLTF bằng Draco Compression để giảm dung lượng tải trang (Ghi chú: Đã thay thế bằng các mô hình Procedural hình học 3D tối giản giúp tải trang tức thì 0 giây).
  - [x] Kiểm tra FPS trên các trình duyệt Chrome, Safari, Firefox để đảm bảo game duy trì ổn định mức 60 FPS.

*Tiêu chí nghiệm thu Phase 6:* Game có âm thanh sống động, hiệu ứng chuyển động mượt mà. Game tải nhanh, chạy trơn tru 60 FPS trên desktop cấu hình phổ thông.

---

### Phase 7: Hỗ trợ thiết bị di động & Tương tác cảm ứng (Mobile Support & Touch Interaction)
**Mục tiêu:** Nâng cấp game để chơi mượt mà trên điện thoại và máy tính bảng, hỗ trợ giao diện responsive và các thao tác vuốt (swipe), chạm (touch).

- [x] **Task 7.1: Xây dựng cơ chế nhận diện vuốt (Swipe Gestures)**
  - [x] Lập trình bộ lắng nghe sự kiện touch (`onTouchStart`, `onTouchMove`, `onTouchEnd`) trên màn hình game.
  - [x] Tính toán khoảng cách (delta X, delta Y) và vận tốc vuốt để nhận diện các cử chỉ:
    - Vuốt Sang Trái (Swipe Left): Di chuyển shipper sang làn trái (tương ứng phím A/ArrowLeft).
    - Vuốt Sang Phải (Swipe Right): Di chuyển shipper sang làn phải (tương ứng phím D/ArrowRight).
    - Vuốt Lên (Swipe Up): Thực hiện hành động Nhảy (Jump) (tương ứng phím W/Space/Up).
    - Vuốt Xuống (Swipe Down): Thực hiện hành động Trượt (Slide) (tương ứng phím S/Down).
  - [x] Đảm bảo cơ chế vuốt không bị xung đột với các cử chỉ cuộn trang mặc định của trình duyệt di động (ngăn chặn `preventDefault` cho các sự kiện chạm/vuốt trên vùng Canvas).
- [x] **Task 7.2: Tối ưu hóa giao diện responsive trên di động (Mobile Responsive UI)**
  - [x] Thiết kế các layout CSS linh hoạt cho màn hình HUD và các Menu (Main Menu, Game Over Screen) để hiển thị sắc nét trên cả màn hình dọc (Portrait) và màn hình ngang (Landscape).
  - [x] Điều chỉnh kích thước font chữ, các nút bấm (Start, Play Again) có kích thước mục tiêu chạm (tap target) lớn (tối thiểu 48px) để người chơi dễ dàng chạm bằng ngón tay.
  - [x] Tối ưu hóa vùng hiển thị Canvas 3D của R3F để tự động co giãn và điều chỉnh góc nhìn Camera (Field of View / Aspect Ratio) phù hợp với tỷ lệ màn hình dọc của điện thoại di động (thường hẹp chiều ngang hơn máy tính).
- [x] **Task 7.3: Hỗ trợ nút điều khiển ảo hoặc hướng dẫn chơi trên di động**
  - [x] Tự động phát hiện thiết bị di động (Mobile Device Detection) qua User-Agent hoặc Media Queries cảm ứng.
  - [x] Cập nhật màn hình hướng dẫn chơi (MainMenu): Thay vì chỉ hiển thị phím `A/D/W/S`, hiển thị hình vẽ minh họa cử chỉ vuốt (Swipe left/right/up/down) cho người dùng di động.
  - [x] Kiểm tra và tinh chỉnh độ nhạy của cử chỉ vuốt để đảm bảo phản hồi tức thì và không bị trễ nhịp game.

*Tiêu chí nghiệm thu Phase 7:* Game tự động nhận diện thiết bị di động, tự động co giãn giao diện hiển thị vừa vặn màn hình điện thoại ở cả chiều ngang và dọc. Người chơi có thể dùng ngón tay vuốt mượt mà để điều khiển shipper nhảy, trượt và chuyển làn nhanh chóng, đạt trải nghiệm chơi tương tự như bản máy tính.

---

### Phase 8: Tích hợp mô hình 3D từ file .glb (GLB Model Integration)
**Mục tiêu:** Thay thế toàn bộ các mô hình 3D dạng Procedural Geometry (xây dựng bằng BoxGeometry, CylinderGeometry, SphereGeometry,…) hiện tại bằng các file `.glb` thực tế có chất lượng mỹ thuật cao hơn, trong khi **đảm bảo tuyệt đối không phá vỡ bất kỳ cơ chế gameplay nào** đang hoạt động (AABB Collision, Object Pooling, Animation States, Physics Simulation).

> **Nguyên tắc bất biến (Non-negotiable Constraints):**
> 1. Hộp va chạm AABB (bounding box) vẫn phải giữ nguyên kích thước theo từng loại obstacle/collectible - không thay đổi số liệu `width/height/depth/yOffset` trong hàm `getObstacleSize()` trừ khi model mới có kích thước thực sự khác biệt lớn.
> 2. Cơ chế Object Pool trong `ObstacleManager` và `CollectibleManager` không thay đổi logic - chỉ thay đổi phần render visual bên trong từng component model.
> 3. Các `ref` dùng cho animation (wheelRef, frontWheelRef, nonLaRef...) vẫn phải được gán chính xác vào các node tương ứng trong GLTF scene graph.
> 4. Toàn bộ `useFrame` game loop (di chuyển, va chạm, culling) không được thay đổi.

#### Chiến lược thay thế (Replacement Strategy)
Sử dụng hook `useGLTF` từ `@react-three/drei` để load model. Mỗi model GLB sẽ được **wrap trong một component riêng biệt** để cô lập phần tải/hiển thị, không làm ảnh hưởng đến logic pool bên ngoài.

```javascript
// Ví dụ pattern thay thế cho từng component model
import { useGLTF } from '@react-three/drei';

function MotorbikeGLBModel({ isDynamic, color }) {
  const { scene, animations } = useGLTF('/assets/models/motorbike.glb');
  const clone = useMemo(() => scene.clone(true), [scene]); // clone để pool an toàn
  // Gán ref vào wheel node từ GLTF để giữ animation
  const frontWheelRef = useRef();
  useEffect(() => {
    frontWheelRef.current = clone.getObjectByName('WheelFront');
  }, [clone]);
  // ...
  return <primitive object={clone} />;
}
```

- [x] **Task 8.1: Chuẩn bị và kiểm tra tài nguyên .glb**
  - [x] Rà soát tất cả file `.glb` hiện có trong `public/assets/models/`: `motorbike.glb`, `bus.glb`, `cafe_cup.glb`, `banana_tree.glb`, `pine_tree.glb`.
  - [x] Dùng công cụ [gltf-viewer](https://gltf-viewer.donmccurdy.com/) hoặc Blender để kiểm tra cấu trúc node, tên mesh, kích thước thực tế (bounding box) và danh sách animation clip (nếu có) của từng file.
  - [x] Đo và ghi lại kích thước thực tế của từng model (width × height × depth) để cập nhật hoặc xác nhận lại các giá trị bounding box trong `getObstacleSize()`.
  - [x] Preload tất cả các model `.glb` cần dùng bằng `useGLTF.preload('/assets/models/...')` ở cấp module để tránh giật lag khi spawn lần đầu.
  - [x] Xác định danh sách các model cần tự chế thêm file `.glb` (ví dụ: `shipper.glb`, `barrier.glb`, `street_cart.glb`, `powerups.glb`) nếu chưa có sẵn, hoặc tạm thời giữ procedural cho những loại chưa có model.

- [x] **Task 8.2: Tạo GLB Loader Utility và Asset Manifest**
  - [x] Tạo file `src/utils/modelLoader.js` chứa hàm tiện ích load và clone GLTF model an toàn cho Object Pool.
  - [x] Tạo file `src/config/modelManifest.js` định nghĩa mapping giữa obstacle/collectible type và đường dẫn file `.glb`, kèm fallback về procedural nếu file không tồn tại.

- [x] **Task 8.3: Thay thế model Xe máy (Motorbike) bằng `motorbike.glb`**
  - [x] Tạo component `MotorbikeGLBInner` + `MotorbikeModel` (Suspense wrapper) trong `src/game/Obstacles.jsx`.
  - [x] Dùng `clone.getObjectByName(...)` để tìm và gán node bánh xe vào `wheelRef` (thử nhiều tên phổ biến).
  - [x] Scale `[0.5, 0.5, 0.5]` để khớp với tọa độ game.
  - [x] AABB `{ width: 0.6, height: 0.9, depth: 1.4, yOffset: 0.45 }` giữ nguyên.
  - [x] Tích hợp `<Suspense fallback={<MotorbikeProcedural />}>` để tránh màn hình trắng.
  - [x] Collision logic trong `getObstacleSize()` và `useFrame` không thay đổi.


- [x] **Task 8.4: Thay thế model Xe buýt (Bus) bằng `bus.glb`**
  - [x] Tạo component `BusGLBInner` + `BusModel` (Suspense wrapper) trong `src/game/Obstacles.jsx`.
  - [x] Scale `[1, 1, 1]` (bus.glb đã đúng kích thước).
  - [x] `<Text>` biển hiệu tuyến xe được gắn vào group bên trên GLB primitive.
  - [x] AABB `{ width: 1.8, height: 2.4, depth: 6.0, yOffset: 1.2 }` giữ nguyên.
  - [x] Collision `useFrame` với bus dynamic không thay đổi.


- [x] **Task 8.5: Thay thế model Ly cà phê (Coffee Cup) bằng `cafe_cup.glb`**
  - [x] Tạo component `CoffeeCupGLBInner` + `CoffeeCupModel` (Suspense wrapper) trong `src/game/Collectibles.jsx`.
  - [x] `primitive` được render bên trong `<group ref={meshRef}>` - rotation.y và position.y float animation áp dụng lên group parent, không bị ảnh hưởng.
  - [x] Floating animation (sine wave Y) và magnet attraction (lerp) vẫn hoạt động vì chúng control `meshRef` group, không phải model bên trong.
  - [x] Collect collision với player không thay đổi.


- [x] **Task 8.6: Thay thế cây trang trí bên đường bằng `banana_tree.glb` và `pine_tree.glb`**
  - [x] Xác định và thay thế 4 nhóm cây procedural trong `Road.jsx`.
  - [x] Tạo `BananaTreeGLB` (left sidewalk) và `PineTreeGLB` (right sidewalk) với `useMemo` clone.
  - [x] Scale phù hợp: banana `[0.6, 0.6, 0.6]`, pine `[0.5, 0.5, 0.5]`.
  - [x] Các cây không có bất kỳ collision logic nào.
  - [x] `receiveShadow = false` trên cây để tối ưu FPS.


- [x] **Task 8.7: Thay thế model Shipper Player bằng `shipper.glb` (nếu có)**
  - [x] File `shipper.glb` chưa có trong `public/assets/models/` → giữ nguyên model procedural trong `Player.jsx`.
  - [x] Ghi chú "Pending Asset" trong `modelManifest.js`.
  - [x] Toàn bộ physics logic `useFrame` (lane lerp, jump gravity, slide squash, crash rotation) và `userData` vẫn nguyên vẹn.


- [x] **Task 8.8: Thiết lập Suspense Loading và Graceful Fallback**
  - [x] Tất cả components GLB được bọc trong `<Suspense fallback={<ProceduralFallback />}>`.
  - [x] Procedural fallback hiển thị mô hình geometry đơn giản trong lúc chờ GLB.
  - [x] `useGLTF.preload()` gọi tại module level trong `Obstacles.jsx`, `Collectibles.jsx`, `Road.jsx`.
  - [x] `LoadingScreen.jsx` hiện tại đã có cơ chế delay - preload sẽ chạy trong thời gian đó.


- [ ] **Task 8.9: Kiểm tra tích hợp tổng thể và tối ưu hiệu năng**
  - [ ] Chạy game đầy đủ từ Menu → Playing → GameOver với tất cả models đã thay thế.
  - [ ] Kiểm tra lần lượt:
    - [ ] Va chạm với xe máy tĩnh/động → Game Over / Shield break đúng.
    - [ ] Va chạm với xe buýt tĩnh/động → Game Over / Shield break đúng.
    - [ ] Va chạm dây điện khi không slide → Game Over.
    - [ ] Va chạm dây điện khi đang slide → Không bị game over.
    - [ ] Nhảy qua xe cart / rào chắn → Không bị game over.
    - [ ] Thu thập cà phê → Cộng điểm đúng.
    - [ ] Thu thập power-ups → Kích hoạt đúng hiệu ứng.
    - [ ] Magnet hút cà phê → Lerp animation về phía player đúng.
  - [ ] Đo FPS trên Chrome/Safari/Firefox với tất cả models GLB, đảm bảo duy trì ≥ 60 FPS.
  - [ ] Đo thời gian tải trang (Load Time) với các model GLB, đảm bảo < 5 giây trên mạng tiêu chuẩn (bao gồm thời gian tải models từ server).
  - [ ] Nếu FPS < 60 hoặc tải > 5s: áp dụng Draco Compression cho các file `.glb` bằng `gltf-pipeline` hoặc `@gltf-transform/cli`.

*Tiêu chí nghiệm thu Phase 8:* Tất cả models xe máy, xe buýt, ly cà phê được render từ file `.glb` với chất lượng đồ họa cao hơn. Toàn bộ cơ chế gameplay (AABB collision, object pooling, physics, power-ups) hoạt động chính xác như trước khi thay thế. Game duy trì ≥ 60 FPS và tải xong trong < 5 giây. Không có hiện tượng "pop-in" model gây giật khung hình khi spawn obstacle.

---

### Phase 9: Thiết kế lại giao diện người dùng (UI Gaming & Saigon Style Redesign)
**Mục tiêu:** Nâng cấp toàn diện thiết kế mỹ thuật các màn hình giao diện (MainMenu, HUD, LoadingScreen, GameOverScreen) theo phong cách đậm chất gaming, thể thao đường phố và bản sắc văn hóa Sài Gòn ban đêm.

- [x] **Task 9.1: Cập nhật Design Tokens & Fonts trong `index.css`**
  - [x] Nhập font `Bebas Neue` từ Google Fonts.
  - [x] Thiết lập các biến màu sắc Neon (Saigon Green, Sunset Orange, Cyber Pink) và các hiệu ứng đổ bóng phát sáng.
  - [x] Định nghĩa các class CSS tiện ích cho phong cách góc vát chéo (`.gaming-slanted`), sọc phân cách đường bộ (`.caution-stripes`), neon nhấp nháy (`.neon-flicker`).
- [x] **Task 9.2: Redesign màn hình tải tài nguyên (LoadingScreen)**
  - [x] Thay đổi loader truyền thống thành bánh xe máy quay nhanh tóe lửa/khói (CSS animation).
  - [x] Thiết kế lại thanh tiến trình (progress bar) dạng cột năng lượng đứt đoạn (segmented).
  - [x] Thêm mảng text trạng thái ngẫu nhiên vui vẻ về công việc của shipper khi tải game.
- [x] **Task 9.3: Redesign màn hình Menu chính (MainMenu)**
  - [x] Làm hiệu ứng chữ neon nhấp nháy phát sáng cho tiêu đề "SÀI GÒN RUSH".
  - [x] Cách điệu hóa Badge Kỷ Lục thành biển số xe máy Sài Gòn cũ.
  - [x] Thiết kế lại các phím điều khiển giả lập phím cơ 3D phẳng trực quan.
  - [x] Thiết kế nút "BẮT ĐẦU CHẠY" xiên góc hầm hố với hiệu ứng vệt sáng quét qua.
- [x] **Task 9.4: Redesign HUD trong trận đấu (HUD)**
  - [x] Thiết kế lại bảng khoảng cách (Score) và bộ đếm Cà phê thành bảng hiển thị LCD xéo góc.
  - [x] Biến đổi bộ đếm tốc độ m/s thành đồng hồ đo tốc độ (Speedometer) dạng dải vòng cung thể thao.
  - [x] Thay đổi các thanh Power-up đếm ngược thành thanh năng lượng đứt đoạn neon rực rỡ.
  - [x] Thu nhỏ DevTools thành bảng lệnh hacker thu gọn góc màn hình.
- [x] **Task 9.5: Redesign màn hình kết thúc game (GameOverScreen)**
  - [x] Thêm hiệu ứng rung lắc/glitch chữ "VA CHẠM RỒI!" màu đỏ neon.
  - [x] Thiết kế bảng kết quả Stats Showcase dưới dạng một hóa đơn giao hàng (Shipper Order Receipt) bị xé rách độc đáo.
  - [x] Thiết kế lại các nút "CHƠI LẠI", "MENU" vát chéo thể thao.
- [x] **Task 9.6: Kiểm tra tương thích Responsive & Trải nghiệm**
  - [x] Đảm bảo các giao diện vát chéo, neon hiển thị sắc nét, responsive tốt trên các dòng điện thoại, máy tính bảng và desktop.
  - [x] Tối ưu CSS để không ảnh hưởng đến FPS của game (giữ vững ≥ 60 FPS).

*Tiêu chí nghiệm thu Phase 9:* Giao diện mang lại cảm giác gaming rõ rệt, kết hợp hài hòa văn hóa Sài Gòn cổ điển và phong cách thể thao/neon hiện đại. Tất cả các nút bấm, hiệu ứng hover, tiến trình tải tài nguyên hoạt động mượt mà. Game responsive tốt trên cả PC và Mobile, không bị lỗi hiển thị hay tràn khung.

---

### Phase 10: Cơn Sốt Đường Phố & Nâng Cấp Shipper (Saigon Street Fever & Shop)
**Mục tiêu:** Tích hợp hệ thống tiến trình game & kinh tế (ví tiền cà phê, cửa hàng nâng cấp power-up, mở khóa xe/skin mới), cơ chế cao trào Fever Mode chạy trên dây điện cao thế, và cơ chế loạng choạng cứu mạng Chaser kết hợp điểm thưởng Near Miss.

- [ ] **Task 10.1: Nâng cấp Zustand Store & Cơ chế Tích lũy Cà phê**
  - [ ] Thêm biến `totalCoffee` tích lũy vĩnh viễn lưu vào `localStorage`.
  - [ ] Xây dựng các action `spendCoffee()`, `upgradePowerup()`, `selectSkin()` trong `useGameStore.js`.
- [ ] **Task 10.2: Xây dựng Cửa hàng Sài Gòn (Saigon Shop UI)**
  - [ ] Thiết kế màn hình Shop mang phong cách tạp hóa vỉa hè neon rực rỡ.
  - [ ] Tạo giao diện nâng cấp thời gian hiệu lực cho Nón Lá, Bánh Mì, Trà Đá.
  - [ ] Thêm phần lựa chọn và mở khóa xe máy/skin mới (Xe Cub cổ điển, Vespa sang chảnh, Xe máy điện).
- [ ] **Task 10.3: Triển khai Kẻ rượt đuổi & Va chạm loạng choạng (Chaser & Stumble)**
  - [ ] Thêm mô hình kẻ rượt đuổi (chó cỏ hoặc shipper đối thủ) chạy phía sau camera.
  - [ ] Lập trình cơ chế vấp ngã loạng choạng (giảm tốc, rung camera, kẻ rượt đuổi áp sát) khi va chạm nhẹ và Game Over nếu tiếp tục va chạm.
  - [ ] Tích hợp hệ thống nhận diện lách xe sát nút (Near Miss Detection) và tặng điểm thưởng kèm hiệu ứng bay neon "+100 NEAR MISS!".
- [ ] **Task 10.4: Triển khai Cơn sốt Sài Gòn (Saigon Fever Mode)**
  - [ ] Thiết lập làn chạy trên không (dây điện chằng chịt) ở độ cao Y = 8.0.
  - [ ] Tích hợp vật phẩm Ớt Siêu Cay (Chili Power-up) để kích hoạt Fever Mode.
  - [ ] Tự động chuyển camera lên cao rộng mở, tắt spawn vật cản đất và kích hoạt cơn mưa cà phê kèm nam châm hút cực mạnh.
  - [ ] Tăng tốc nhạc nền sang phiên bản remix sôi động và lerp nhân vật hạ cánh an toàn khi hết giờ.

*Tiêu chí nghiệm thu Phase 10:* Người chơi tích lũy cà phê sau mỗi trận chạy, có thể mở khóa xe mới và nâng cấp power-up. Cơ chế Fever Mode kích hoạt mượt mà, camera đổi góc điện ảnh, nhân vật bay trên không hút cà phê trên nền nhạc sôi động mà không tụt FPS. Va chạm nhẹ không làm chết game ngay mà kích hoạt Chaser và rung màn hình, người chơi có cơ hội sống sót. Điểm thưởng Near Miss hiển thị hiệu quả khi né tránh sát nút.

