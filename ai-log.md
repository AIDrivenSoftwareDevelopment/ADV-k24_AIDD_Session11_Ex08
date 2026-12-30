# Nhật ký giao việc — S11 Bài 08 (Đổi giờ theo lô, dừng sau task 2)

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Thực hiện theo lô kế hoạch `docs/plans/reschedule.md`: **chỉ làm Task 1 và Task 2**, **dừng ngay sau Task 2**, **chưa làm Task 3 và Task 4**. Mỗi task đi đủ Đỏ rồi mới Xanh (viết `tests/date.test.js` đỏ trước rồi cài `src/date.js` + dùng chung trong `server/index.js`; viết `tests/reschedule.test.js` đỏ trước rồi cài kiểm đầu vào `PATCH /api/bookings/:id/reschedule` trả 404/400/409 và tạm trả 501 khi hợp lệ). Không sửa `src/MyBookingsView.jsx` hay `src/styles.css`, không tự commit. | Hoàn thành tuần tự Task 1 (7 test trong `tests/date.test.js` đỏ → xanh) và Task 2 (5 test trong `tests/reschedule.test.js` đỏ → xanh), dừng đúng sau Task 2 và không đụng Task 3–4. | Tại điểm dừng tự làm đủ 4 việc: chạy `npm test` (21/21 pass), kiểm `git status` và `git diff --stat` khớp 100% mục "File sẽ sửa" của Task 1–2, đọc diff đối chiếu 3 quy tắc trong plan, rồi commit (`cc0762f`). |
| 2 | Viết lệnh gọi thử API `PATCH /api/bookings/:id/reschedule` với một lịch hợp lệ trong tương lai để kiểm chứng điều "chưa có" (máy chủ tạm trả 501 và không đổi giờ trong CSDL). | Đưa lệnh tạo lịch `2099-10-01 09:00–10:00` rồi gửi `PATCH /api/bookings/4/reschedule` với `{"startTime":"11:00","endTime":"12:00"}` và gọi lại `GET /api/bookings`. | Tự chạy máy chủ trên CSDL tạm, ghi nhận `HTTP 501` (`{"error":"Chưa cài đặt lưu giờ mới (thuộc Task 3)"}`) và giờ vẫn giữ `09:00–10:00` (`evidence/07-unimplemented-501-check.txt`). |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 9, pass 9, fail 0` | (không có) | `a8493e9` |
| Đỏ (Task 1) | `node --test tests/date.test.js` | Chạy lỗi import trước khi cài hàm | `SyntaxError: The requested module '../src/date.js' does not provide an export named 'isBookingNotStarted'` | (trước commit điểm dừng) |
| Đỏ (Task 2) | `node --test tests/reschedule.test.js` | `tests 5, pass 1, fail 4` | `actual: 404` cho các ca mong 400, 409, 501 vì chưa có đường `PATCH /reschedule` | (trước commit điểm dừng) |
| Xanh (điểm dừng sau Task 2) | `npm test` | `tests 21, pass 21, fail 0` | (không có) | `cc0762f` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Bỏ điều kiện kiểm tra `existing.status !== 'booked'` trong nhánh `PATCH /api/bookings/:id/reschedule` của `server/index.js` | Đỏ (`tests 21, pass 20, fail 1`: ca *đổi giờ lịch đã hủy trả 409* trả 501 thay vì 409; lưu tại `evidence/08-mutation-check.txt`) | Khôi phục lại `server/index.js` bằng `git checkout -- server/index.js`, xác nhận test Task 2 canh đúng trạng thái lịch đã hủy. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không có phần nào vượt phạm vi sang Task 3 hay Task 4. Đã kiểm tra kỹ 4 mục tại điểm dừng: `git status` chỉ có 2 tệp test mới (`tests/date.test.js`, `tests/reschedule.test.js`) và 2 tệp sửa (`src/date.js`, `server/index.js`), `src/MyBookingsView.jsx` và `src/styles.css` hoàn toàn không thay đổi, `server/index.js` dùng chung đúng `isBookingNotStarted` từ `src/date.js` và tạm trả `501` cho yêu cầu hợp lệ.
- Phát hiện bằng cách nào: Tự chạy `npm test`, `git status --short`, `git diff --stat`, đọc toàn bộ diff và gọi thử trực tiếp API trên máy chủ chạy thật.
- Đã xử lý và kiểm lại ra sao: Chốt commit điểm dừng (`cc0762f`) và lập biên bản điểm dừng trong `answers.md`.

## 5. Giải thích bằng lời của mình

- Test nào canh quy tắc, nó gửi gì và mong gì?
  - `tests/date.test.js` (7 ca) kiểm trực tiếp hai hàm thuần `isBookingNotStarted` (ngày tương lai, cùng ngày sau giờ hiện tại, đúng giờ hoặc trước giờ hiện tại, ngày đã qua) và `isValidTimeRange` (HH:MM hợp lệ, kết thúc `<=` bắt đầu, định dạng thiếu số 0, giờ/phút vượt `23:59`, chuỗi rỗng/`null`).
  - `tests/reschedule.test.js` (5 ca) gửi `PATCH /api/bookings/:id/reschedule` để canh: không tìm thấy id → 404; giờ sai định dạng hoặc `endTime <= startTime` → 400 và giữ nguyên giờ cũ; lịch đã hủy → 409 và giữ nguyên dữ liệu; lịch đã qua (`2020-03-02`) → 409 và giữ nguyên dữ liệu; lịch hợp lệ chưa bắt đầu → tạm trả 501 (chưa cập nhật DB ở Task 2).
- Bộ test còn chưa canh điều gì?
  - Chưa canh phần kiểm tra trùng giờ với lịch khác trong cùng phòng/cùng ngày và lưu giờ mới vào CSDL (thuộc Task 3), cũng như nút `"Đổi giờ"` và hộp thoại lỗi trên giao diện `"Lịch của tôi"` (thuộc Task 4).
