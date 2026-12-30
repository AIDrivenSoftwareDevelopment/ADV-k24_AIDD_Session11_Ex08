import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('đổi giờ lịch không tồn tại trả 404', async () => {
  const res = await app.api('/api/bookings/999999/reschedule', 'PATCH', {startTime: '11:00', endTime: '12:00'});
  assert.equal(res.status, 404);
});

test('đổi giờ với khung giờ sai định dạng hoặc kết thúc không sau bắt đầu trả 400', async () => {
  assert.equal((await app.book({date: '2099-09-01', title: 'Đổi giờ sai'})).status, 201);
  const target = (await app.listBookings()).find((b) => b.title === 'Đổi giờ sai');

  const r1 = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {startTime: '11:00', endTime: '11:00'});
  assert.equal(r1.status, 400);

  const r2 = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {startTime: '9:00', endTime: '10:00'});
  assert.equal(r2.status, 400);

  const saved = (await app.listBookings()).find((b) => b.id === target.id);
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});

test('đổi giờ lịch đã hủy trả 409 và giữ nguyên dữ liệu', async () => {
  assert.equal((await app.book({date: '2099-09-02', title: 'Lịch đã hủy'})).status, 201);
  const target = (await app.listBookings()).find((b) => b.title === 'Lịch đã hủy');
  assert.equal((await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'})).status, 200);

  const res = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {startTime: '11:00', endTime: '12:00'});
  assert.equal(res.status, 409);

  const saved = (await app.listBookings()).find((b) => b.id === target.id);
  assert.equal(saved.status, 'cancelled');
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});

test('đổi giờ lịch đã bắt đầu hoặc đã qua trả 409 và giữ nguyên dữ liệu', async () => {
  assert.equal((await app.book({date: '2020-03-02', title: 'Lịch đã qua'})).status, 201);
  const target = (await app.listBookings()).find((b) => b.title === 'Lịch đã qua');

  const res = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {startTime: '11:00', endTime: '12:00'});
  assert.equal(res.status, 409);

  const saved = (await app.listBookings()).find((b) => b.id === target.id);
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});

test('đổi giờ với dữ liệu hợp lệ ở Task 2 tạm trả 501 và chưa đổi giờ trong CSDL', async () => {
  assert.equal((await app.book({date: '2099-09-03', title: 'Lịch hợp lệ chờ Task 3'})).status, 201);
  const target = (await app.listBookings()).find((b) => b.title === 'Lịch hợp lệ chờ Task 3');

  const res = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {startTime: '11:00', endTime: '12:00'});
  assert.equal(res.status, 501);

  const saved = (await app.listBookings()).find((b) => b.id === target.id);
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});
