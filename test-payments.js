const base = 'http://localhost:3000/api';
const json = { 'Content-Type': 'application/json' };

async function call(path, options) {
  const res = await fetch(base + path, options);
  return { status: res.status, data: await res.json() };
}

async function login(email, password) {
  const res = await call('/auth/login', {
    method: 'POST',
    headers: json,
    body: JSON.stringify({ email, password }),
  });
  return { ...json, Authorization: `Bearer ${res.data.accessToken}` };
}

async function main() {
  const student = await login('ana@example.com', 'password123');
  const admin = await login('anacruz@example.com', '12345678');

  const methods = await call('/payment-methods', { headers: student });
  console.log('methods', methods.status, methods.data.map((m) => m.name));

  const mine = await call('/bookings', { headers: student });
  const booking = mine.data.find((b) => b.status.name === 'completed');

  const paid = await call(`/bookings/${booking.id}/payments`, {
    method: 'POST',
    headers: student,
    body: JSON.stringify({ method: 'gcash', amount: 200 }),
  });
  console.log('pay', paid.status, paid.data.status);

  const list = await call(`/bookings/${booking.id}/payments`, { headers: student });
  console.log('list', list.status, list.data.length, 'payment(s)');

  const refundEarly = await call(`/payments/${paid.data.id}/refund`, { method: 'PATCH', headers: admin });
  console.log('refund too early', refundEarly.status);

  const asStudent = await call(`/payments/${paid.data.id}/confirm`, { method: 'PATCH', headers: student });
  console.log('confirm as student', asStudent.status);

  const confirmed = await call(`/payments/${paid.data.id}/confirm`, { method: 'PATCH', headers: admin });
  console.log('confirm', confirmed.status, confirmed.data.status);

  const refunded = await call(`/payments/${paid.data.id}/refund`, { method: 'PATCH', headers: admin });
  console.log('refund', refunded.status, refunded.data.status);
}

main();