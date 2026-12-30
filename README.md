# TH02 — Danh sách học liệu từ REST API

Ứng dụng di động lấy và hiển thị danh sách học liệu thật từ REST API bằng `fetch()` và `async/await`, có xử lý trạng thái tải, lỗi kết nối, tìm kiếm và tải lại.

## Hình ảnh giao diện
> Ảnh chụp thực tế từ ứng dụng chạy trên **Expo Web (khung màn hình di động 390×844)** với dữ liệu thật từ JSONPlaceholder API.

| Danh sách học liệu từ API | Modal xem chi tiết | Tìm kiếm không có kết quả |
| :---: | :---: | :---: |
| ![Danh sách học liệu](screenshots/01-course-list.png) | ![Chi tiết học liệu](screenshots/02-course-detail-modal.png) | ![Không có kết quả](screenshots/03-course-search-empty.png) |

## Chức năng

### Đã hoàn thành
- Gọi REST API công khai qua lớp dịch vụ riêng `src/api/coursesApi.js` (`fetchCourses()`), kiểm tra `response.ok`, định dạng JSON, kiểu mảng và các trường bắt buộc (`id`, `title`, `body`), có timeout bằng `AbortController`.
- Hiển thị trạng thái **đang tải** (`ActivityIndicator`), **tải thành công** (`FlatList` với component `CourseCard.js`) và **lỗi kết nối/HTTP** kèm thông báo tiếng Việt rõ ràng.
- Tìm kiếm/lọc danh sách theo tiêu đề hoặc nội dung (`TextInput`), hiển thị **"Không có kết quả"** khi không khớp từ khóa kèm nút xóa bộ lọc.
- Nút **Tải lại / Thử lại** xóa trạng thái lỗi cũ, gọi lại API và bị vô hiệu hóa khi đang tải để tránh bấm liên tục; hỗ trợ kéo xuống để làm mới (`onRefresh`).
- Chạm vào một thẻ học liệu để mở modal xem toàn bộ nội dung chi tiết.

### Chưa thực hiện
- Không có backend riêng (sử dụng API mẫu công khai theo yêu cầu bài TH02).

## Công nghệ và dữ liệu
- React Native (`0.88.2`), Expo (`~58.1.5`), JavaScript (`.js`).
- API sử dụng: `https://jsonplaceholder.typicode.com/posts?_limit=24`
- Cấu trúc mã nguồn:
  ```text
  th02-course-api/
  ├── App.js
  ├── index.js
  ├── app.json
  ├── package.json
  ├── README.md
  ├── screenshots/
  │   ├── 01-course-list.png
  │   ├── 02-course-detail-modal.png
  │   └── 03-course-search-empty.png
  └── src/
      ├── api/
      │   └── coursesApi.js
      └── components/
          └── CourseCard.js
  ```

## Chạy chương trình
```bash
npm install
npx expo start
```
Mở bằng **Expo Go** trên Android/iOS (hoặc trình giả lập Android/iOS). Có thể chạy `npm run web` để xem nhanh trên trình duyệt.

## Tự kiểm thử
| Kịch bản | Trạng thái |
| --- | --- |
| Gọi API mẫu thật bằng `fetchCourses()` trên Node (đủ 24 học liệu) | PASS |
| Đóng gói Metro/Expo bundle Android & Web (`npx expo export`) | PASS |
| Hiển thị danh sách, modal chi tiết & tìm kiếm không có kết quả (Expo Web `390×844`) | PASS |
| Có mạng trên thiết bị Expo Go: hiển thị danh sách 24 học liệu | CHƯA THỬ trên Expo Go (Android/iOS) |
| Tắt Internet, bấm **Tải lại** → hiện thông báo lỗi | CHƯA THỬ trên Expo Go (Android/iOS) |
| Bật mạng lại, bấm **Thử lại / Tải lại** → hiển thị lại danh sách | CHƯA THỬ trên Expo Go (Android/iOS) |

> Trước khi xác nhận hoàn tất cuối cùng, hãy tự chạy thử kịch bản bật/tắt mạng trên thiết bị Expo Go thật và cập nhật lại trạng thái trung thực.

## Ghi chú thực hành với PLAI
- Đã hỏi trợ lý PLAI (`https://troly.ngocminhtran.com`) về cách kiểm thử các trường hợp lỗi mạng/timeout/JSON và rà soát khối `try/catch/finally` trong `fetchCourses()` và `loadCourses()` để tránh kẹt trạng thái `loading`.
- Tự rà soát lại mã nguồn: đã có `AbortController` timeout 12 giây, kiểm tra `response.ok`, kiểu mảng và trường dữ liệu bắt buộc (`id`, `title`, `body`), khóa nút **Tải lại / Thử lại** khi đang tải (`disabled={loading}`).
