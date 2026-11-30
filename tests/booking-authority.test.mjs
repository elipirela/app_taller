import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadModule } from './helpers/load-module.mjs';

test('booking uses one database operation and returns catalog prices', async () => {
  const calls = [];
  const { POST } = loadModule('src/app/api/appointments/route.ts', {
    dependencies: {
      '@/lib/tracking-id': { generateTrackingId: () => 'TL-26-ABCDEFGH2345' },
      '@/lib/supabase/server': { getSupabaseServer: () => ({ rpc: async (...args) => {
        calls.push(args);
        return { data: { id: 'saved', name: 'Catalog service', category: 'Maintenance', price_min: 65, price_max: 110 }, error: null };
      } }) },
    },
  });
  const body = { vehicle: { brand: 'SEAT', model: 'León', year: 2020, plate: '1234 ABC' }, service: { serviceId: '8dc751e5-6ca6-43a3-a471-aa33c61fa701', serviceName: 'Ignored', priceMin: 1, priceMax: 2 }, booking: { clientName: 'Fixture', clientPhone: '600000001', date: '2099-01-05', time: '08:30' } };
  const res = await POST(new Request('http://localhost/api/appointments', { method: 'POST', body: JSON.stringify(body) }));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'book_reception');
  assert.equal(calls[0][1].p_service, body.service.serviceId);
  assert.ok(!JSON.stringify(calls).includes('Ignored'));
  const result = await res.json();
  assert.equal(result.appointmentId, 'saved');
  assert.equal(result.summary.priceMin, 65);
  assert.equal(result.summary.priceMax, 110);
});
