# Sài Gòn Rush - Product Requirement Document (PRD)

## 1. Giới thiệu dự án (Project Overview)
**Sài Gòn Rush** là một trò chơi 3D Endless Runner chạy trên trình duyệt web, lấy cảm hứng từ tựa game nổi tiếng Subway Surfers nhưng được bản sắc hóa hoàn toàn với bối cảnh, nhân vật và văn hóa đặc trưng của Sài Gòn (Thành phố Hồ Chí Minh), Việt Nam. 

Người chơi sẽ hóa thân thành một **Shipper công nghệ** năng động, vượt qua các con phố nhộn nhịp của Sài Gòn, né tránh những chướng ngại vật quen thuộc hàng ngày và thu thập những ly **Cà phê sữa đá** để tiếp sức tăng tốc và đạt điểm số cao nhất.

---

## 2. Đối tượng mục tiêu (Target Audience)
- **Game thủ phổ thông (Casual Gamers):** Những người tìm kiếm trò chơi giải trí nhanh, dễ chơi nhưng có tính thử thách cao trực tiếp trên trình duyệt.
- **Người yêu thích văn hóa Việt Nam:** Đặc biệt là giới trẻ và những ai yêu mến nhịp sống sôi động, đầy màu sắc của đường phố Sài Gòn.

---

## 3. Trải nghiệm người dùng & Gameplay Core Loop

### 3.1. Vòng lặp Gameplay chính (Core Loop)
```mermaid
graph TD
    A[Màn hình bắt đầu / Start Screen] --> B[Bắt đầu chạy / Start Run]
    B --> C[Né vật cản & Thu thập Cà phê / Obstacles & Coffee]
    C --> D{Va chạm vật cản?}
    D -- Không --> E[Tốc độ tăng dần dựa trên lượng Cà phê]
    E --> C
    D -- Có --> F{Có khiên Nón Lá?}
    F -- Có --> G[Mất khiên - Tiếp tục chạy]
    G --> C
    F -- Không --> H[Game Over & Lưu Highscore]
    H --> A
```

### 3.2. Cơ chế di chuyển & Điều khiển (Desktop-only)
Người chơi điều khiển nhân vật chạy trên **3 làn đường cố định** bằng bàn phím:
- **Phím Mũi tên Trái / A:** Di chuyển sang làn trái.
- **Phím Mũi tên Phải / D:** Di chuyển sang làn phải.
- **Phím Mũi tên Lên / W / Space:** Nhảy lên (vượt qua rào chắn thấp, nắp cống hoặc gánh hàng rong).
- **Phím Mũi tên Xuống / S:** Cúi người / Trượt xuống (né dây điện chằng chịt hoặc thanh chắn cao).

---

## 4. Các tính năng chính (Key Features)

### 4.1. Hệ thống Nhân vật & Vật cản đậm chất Sài Gòn
*   **Nhân vật chính:** Một shipper công nghệ mặc đồng phục tươi sáng (áo khoác xanh lá/cam, mũ bảo hiểm), đeo thùng hàng phía sau.
*   **Chướng ngại vật trên đường phố:**
    *   *Xe máy (Motorbikes):* Có xe dựng đỗ bên đường (tĩnh) và xe máy chạy ngược chiều (động).
    *   *Xe buýt Sài Gòn (Saigon Bus):* Xe buýt màu xanh lá/vàng quen thuộc chạy ngược chiều hoặc đỗ tĩnh chiếm toàn bộ một làn đường.
    *   *Gánh hàng rong / Xe đẩy hủ tiếu (Street Food Carts):* Vật cản tĩnh ở tầm thấp buộc người chơi phải nhảy qua.
    *   *Rào chắn công trình (Construction Barriers):* Rào chắn công trình "lô cốt" đặc trưng trên đường phố Sài Gòn.
    *   *Dây điện treo thấp (Hanging Wires):* Các bó dây điện chằng chịt treo ngang đường, buộc nhân vật phải cúi người trượt qua.

### 4.2. Cơ chế Thu thập & Tăng tốc (Coffee Collection & Speed Mechanics)
*   Thay vì thu thập tiền xu (coins), người chơi sẽ thu thập các **Ly Cà phê sữa đá** (biểu tượng năng lượng của Sài Gòn).
*   **Cơ chế tăng tốc:** 
    *   Trò chơi bắt đầu với tốc độ cơ bản $V_0$.
    *   Mỗi khi thu thập được một lượng cà phê nhất định (ví dụ: cứ mỗi 10 ly cà phê), tốc độ di chuyển của màn chơi sẽ tăng thêm một lượng nhỏ $\Delta V$.
    *   Tốc độ tối đa sẽ có giới hạn trần ($V_{max}$) để đảm bảo game vẫn có thể phản xạ được.
    *   Tốc độ cao hơn đồng nghĩa với việc điểm số tăng nhanh hơn, tạo động lực mạo hiểm cho người chơi.

### 4.3. Hệ thống Power-ups (Vật phẩm bổ trợ)
Khi chạy, người chơi có thể nhặt các vật phẩm đặc biệt xuất hiện ngẫu nhiên trên đường:
1.  **Nón Lá (Shield/Bất tử):**
    *   *Hiệu ứng:* Cho phép người chơi bỏ qua một lần va chạm vật cản mà không bị Game Over.
    *   *Thời gian tác dụng:* 10 giây (hoặc biến mất ngay sau khi va chạm xảy ra).
2.  **Bánh Mì (Coffee Magnet/Nam châm):**
    *   *Hiệu ứng:* Tự động hút tất cả các ly cà phê ở cả 3 làn đường về phía nhân vật.
    *   *Thời gian tác dụng:* 15 giây.
3.  **Trà Đá (Double Coffee/Multiplier):**
    *   *Hiệu ứng:* Mỗi ly cà phê thu thập được sẽ được tính gấp đôi (x2) vào quỹ điểm/năng lượng.
    *   *Thời gian tác dụng:* 12 giây.

### 4.4. Hệ thống Điểm số & Kỷ lục (Score & High Scores)
*   **Điểm số (Score):** Tăng liên tục theo thời gian chạy (tính bằng mét quãng đường) cộng với điểm thưởng từ việc thu thập cà phê.
*   **Điểm kỷ lục (High Score):** Lưu trữ điểm số cao nhất của người chơi trên thiết bị thông qua `localStorage`. Hiển thị điểm kỷ lục ở màn hình chính và màn hình Game Over.

---

## 5. Thiết kế & Mỹ thuật (Visuals & Art Style)
*   **Phong cách đồ họa:** Low-poly 3D Stylized. Phong cách này giúp giảm tải dung lượng tải trang, tối ưu hóa hiệu năng WebGL nhưng vẫn giữ được nét trẻ trung, rực rỡ và nghệ thuật.
*   **Môi trường đường chạy:** 
    *   Đường phố Sài Gòn với nhà ống đặc trưng hai bên đường, ban công đầy cây xanh, biển hiệu quảng cáo viết bằng tiếng Việt rực rỡ sắc màu (như "Phở nóng", "Cà phê vỉa hè", "Cắt tóc").
    *   Hệ thống dây điện chằng chịt nối giữa các cột điện.
    *   Bảng màu ấm áp, năng động, mang cảm giác nắng ấm đặc trưng của miền Nam.

---

## 6. Yêu cầu phi chức năng (Non-Functional Requirements)

### 6.1. Hiệu năng & Tương thích (Performance & Compatibility)
- **Tốc độ tải (Load Time):** Trò chơi phải tải nhanh dưới 5 giây trên kết nối mạng tiêu chuẩn. Các file model 3D (.glb/.gltf) phải được nén chặt (Draco compression).
- **Tần số quét khung hình (Frame Rate):** Duy trì ổn định ở mức 60 FPS trên các máy tính cấu hình trung bình thông qua trình duyệt Chrome, Safari, Firefox.
- **Responsive:** Canvas của game phải co giãn toàn màn hình (Full Screen Canvas) và giữ đúng tỷ lệ khung hình hiển thị (Aspect Ratio) trên các kích thước màn hình desktop khác nhau.

### 6.2. Lưu trữ dữ liệu (Data Storage)
- Trò chơi không yêu cầu tài khoản đăng nhập. Điểm số cao nhất sẽ được lưu trữ cục bộ trên trình duyệt của người chơi.

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)
1.  Người chơi có thể bắt đầu game từ màn hình Menu chính.
2.  Nhân vật di chuyển mượt mà giữa 3 làn đường và thực hiện các động tác nhảy/trượt chuẩn xác khi bấm phím.
3.  Hệ thống sinh chướng ngại vật chạy liên tục mà không có hiện tượng giật lag hay chồng chéo vô lý.
4.  Cơ chế tăng tốc hoạt động chính xác khi thu thập đủ số lượng ly cà phê quy định.
5.  Các vật phẩm bổ trợ (Power-ups) khi nhặt hoạt động đúng tính năng và có thanh đếm ngược thời gian (HUD progress bar).
6.  Trò chơi kết thúc khi va chạm với vật cản mà không có khiên bảo vệ, sau đó hiển thị màn hình Game Over với điểm số đạt được và cập nhật High Score nếu có.
