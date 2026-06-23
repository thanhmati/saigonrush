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
