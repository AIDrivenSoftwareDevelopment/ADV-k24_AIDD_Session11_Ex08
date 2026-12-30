import assert from 'node:assert/strict';
import {test} from 'node:test';
import {isBookingNotStarted, isValidTimeRange} from '../src/date.js';

test('isBookingNotStarted: lịch ở ngày tương lai là chưa bắt đầu', () => {
  assert.equal(isBookingNotStarted({date: '2026-12-31', startTime: '08:00'}, {date: '2026-12-30', time: '14:00'}), true);
});

test('isBookingNotStarted: lịch cùng ngày có giờ bắt đầu lớn hơn giờ hiện tại là chưa bắt đầu', () => {
  assert.equal(isBookingNotStarted({date: '2026-12-30', startTime: '14:01'}, {date: '2026-12-30', time: '14:00'}), true);
});

test('isBookingNotStarted: lịch cùng ngày đúng giờ bắt đầu hoặc đã qua giờ là đã bắt đầu', () => {
  assert.equal(isBookingNotStarted({date: '2026-12-30', startTime: '14:00'}, {date: '2026-12-30', time: '14:00'}), false);
  assert.equal(isBookingNotStarted({date: '2026-12-30', startTime: '13:59'}, {date: '2026-12-30', time: '14:00'}), false);
});

test('isBookingNotStarted: lịch ngày đã qua trả về false', () => {
  assert.equal(isBookingNotStarted({date: '2026-12-29', startTime: '23:00'}, {date: '2026-12-30', time: '08:00'}), false);
});

test('isValidTimeRange: nhận khung giờ HH:MM hợp lệ có giờ kết thúc sau giờ bắt đầu', () => {
  assert.equal(isValidTimeRange('09:00', '10:30'), true);
  assert.equal(isValidTimeRange('00:00', '23:59'), true);
});

test('isValidTimeRange: từ chối khi kết thúc bằng hoặc trước bắt đầu', () => {
  assert.equal(isValidTimeRange('10:00', '10:00'), false);
  assert.equal(isValidTimeRange('11:00', '10:00'), false);
});

test('isValidTimeRange: từ chối định dạng sai hoặc giờ phút ngoài 00:00-23:59', () => {
  assert.equal(isValidTimeRange('9:00', '10:00'), false);
  assert.equal(isValidTimeRange('24:00', '25:00'), false);
  assert.equal(isValidTimeRange('09:60', '10:00'), false);
  assert.equal(isValidTimeRange('', '10:00'), false);
  assert.equal(isValidTimeRange(null, '10:00'), false);
});
