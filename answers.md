# Biên bản điểm dừng sau Task 2 — S11 Bài 08 (Đổi giờ theo lô)

## 1. Kết quả 4 việc tự kiểm tại điểm dừng

1. **Chạy `npm test`:** Đạt **21/21 pass, 0 fail** (9 ca nền `booking-basics.test.js` + 7 ca `date.test.js` + 5 ca `reschedule.test.js`). Lưu đầy đủ ở `evidence/05-breakpoint-npm-test.txt`.
2. **Xem `git status` và `git diff --stat`, đối chiếu mục "File sẽ sửa" của Task 1 và Task 2:**
   - Tệp mới chưa theo dõi (`git status`): `tests/date.test.js`, `tests/reschedule.test.js`.
   - Tệp đã sửa (`git diff --stat`): `src/date.js` (+13 dòng), `server/index.js` (+34/-4 dòng).
   - Khớp 100% với danh sách "File sẽ sửa" của Task 1–2 trong `docs/plans/reschedule.md`; **không chạm** vào `src/MyBookingsView.jsx` hay `src/styles.css` (của Task 4). Lưu tại `evidence/06-breakpoint-git-check.txt`.
3. **Đọc diff đối chiếu quy tắc:**
   - `server/index.js` đã bỏ bản `isBookingNotStarted` cục bộ và dùng chung hàm từ `src/date.js`.
   - `PATCH /api/bookings/:id/reschedule` kiểm đủ thứ tự: không có lịch → `404`, sai `isValidTimeRange` → `400`, lịch đã hủy hoặc đã bắt đầu → `409` (không đụng DB), hợp lệ → tạm trả `501`.
4. **Commit điểm dừng:** `cc0762f` (`Batch: hoàn thành Task 1 và Task 2 đổi giờ theo TDD, dừng tại điểm dừng`).

## 2. Biên bản điểm dừng: Đã có vs Chưa có

### Đã có (hoàn thành Task 1 và Task 2)
- Hai hàm dùng chung trong `src/date.js`: `isBookingNotStarted(booking, current)` và `isValidTimeRange(startTime, endTime)` kèm 7 unit test trong `tests/date.test.js`.
- `server/index.js` dùng chung `isBookingNotStarted` cho cả đường hủy lịch và đường đổi giờ.
- Đường API `PATCH /api/bookings/:id/reschedule` đã kiểm tra đầu vào đầy đủ: trả `404` khi không thấy lịch, `400` khi khung giờ không hợp lệ hoặc JSON lỗi, `409` khi lịch đã hủy hoặc đã bắt đầu (dữ liệu giữ nguyên), và tạm trả `501` khi đầu vào hợp lệ.
- 5 integration test trong `tests/reschedule.test.js` đã xanh cùng toàn bộ 21/21 test của dự án.

### Chưa có (để lại cho Task 3 và Task 4)
- **Task 3:** Chưa kiểm tra trùng khung giờ với các lịch `"Đã đặt"` khác trong cùng phòng/cùng ngày (bỏ qua chính nó, bỏ qua lịch đã hủy và phòng khác), và **chưa cập nhật `start_time`, `end_time` mới vào bảng `bookings`** (hiện trả `501`).
- **Task 4:** Chưa có nút `"Đổi giờ"` và hộp thoại đổi giờ trên màn `"Lịch của tôi"` (`src/MyBookingsView.jsx`, `src/styles.css`).

## 3. Tự kiểm một điều "chưa có" trên máy chủ thật

Chạy `ex08/app` trên cơ sở dữ liệu tạm, tạo lịch hợp lệ trong tương lai (`2099-10-01`, `09:00–10:00`, `id = 4`), sau đó gọi API đổi giờ với khung giờ hợp lệ:

```text
PATCH /api/bookings/4/reschedule
Body: {"startTime": "11:00", "endTime": "12:00"}

HTTP Status: 501
Response Body: {"error":"Chưa cài đặt lưu giờ mới (thuộc Task 3)"}
```

Gọi lại `GET /api/bookings` xác nhận lịch `id = 4` vẫn giữ nguyên `09:00–10:00` (`status = booked`). Bằng chứng lưu tại `evidence/07-unimplemented-501-check.txt`.
