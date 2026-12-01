import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { parsePmLine, readSnapshot } from '../src/hargassner.js';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { boiler, readAndPublish, status } from '../src/devices/boiler.js';
import { pmLine, startFakeBoiler } from './helpers.js';

test('parsePmLine reads the channels and ignores other lines', () => {
  const snapshot = parsePmLine(pmLine());
  assert.equal(snapshot.boilerTemperature, 65.2);
  assert.equal(snapshot.power, 48);
  assert.equal(snapshot.faultCode, 0);
  assert.equal(snapshot.outdoorTemperature, 4.5);
  assert.equal(parsePmLine('zone 1 2 3'), null);
  assert.equal(parsePmLine('pm 1 2 3'), null, 'too short: another firmware');
});

test('normalizeConfig forces types and keeps the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
  const config = normalizeConfig({ host: ' 10.0.0.2 ', port: '2323' });
  assert.equal(config.host, '10.0.0.2');
  assert.equal(config.port, 2323);
});

test('readSnapshot reads a line from the boiler, and fails without a host', async () => {
  const server = await startFakeBoiler(() => `noise\r\n${pmLine({ 3: 71 })}`);
  try {
    const snapshot = await readSnapshot({ host: '127.0.0.1', port: server.port });
    assert.equal(snapshot.boilerTemperature, 71);
  } finally {
    await server.close();
  }
  await assert.rejects(readSnapshot({ host: '', port: 23 }), /No boiler address/);
});

test('the device carries the mandatory feature fields', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, normalizeConfig());
  assert.ok(device.features.length > 0);
  for (const feature of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
    }
  }
  assert.equal(DEVICE_BLUEPRINTS.length, 1);
});

test('readAndPublish publishes states and fires fault events on transitions only', async () => {
  let line = pmLine();
  const server = await startFakeBoiler(() => line);
  const gladys = createFakeGladys();
  const config = normalizeConfig({ host: '127.0.0.1', port: server.port });
  try {
    status.faultCode = 0;
    await readAndPublish(gladys, config, { fireEvents: true });
    assert.ok(gladys.fake.states.length >= 6);
    assert.equal(gladys.fake.sceneEvents.length, 0);

    line = pmLine({ 30: 12 });
    await readAndPublish(gladys, config, { fireEvents: true });
    await readAndPublish(gladys, config, { fireEvents: true });
    assert.deepEqual(
      gladys.fake.sceneEvents.map((e) => [e.key, e.data.fault_code]),
      [['boiler_fault', 12]],
    );

    line = pmLine({ 30: 0 });
    await readAndPublish(gladys, config, { fireEvents: false });
    assert.equal(gladys.fake.sceneEvents.length, 1, 'no event when fireEvents is false');
    assert.equal(status.faultCode, 0);
  } finally {
    await server.close();
  }
});

test('an unreachable boiler fires boiler_offline once', async () => {
  const server = await startFakeBoiler(() => pmLine());
  const { port } = server;
  await server.close();
  const gladys = createFakeGladys();
  const config = normalizeConfig({ host: '127.0.0.1', port });
  status.online = true;
  await assert.rejects(readAndPublish(gladys, config, { fireEvents: true }));
  await assert.rejects(readAndPublish(gladys, config, { fireEvents: true }));
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    ['boiler_offline'],
  );
  assert.equal(status.online, false);
});

test('the test_connection action answers in four languages', async () => {
  const server = await startFakeBoiler(() => pmLine());
  try {
    const message = await boiler.actions.test_connection(createFakeGladys(), {
      config: normalizeConfig({ host: '127.0.0.1', port: server.port }),
    });
    assert.deepEqual(Object.keys(message), ['en', 'fr', 'de', 'es']);
  } finally {
    await server.close();
  }
});

test('the poller honours poll_frequency', async () => {
  const server = await startFakeBoiler(() => pmLine());
  try {
    const gladys = createFakeGladys();
    const config = normalizeConfig({ host: '127.0.0.1', port: server.port });
    const device = { external_id: boiler.deviceExternalId(gladys) };
    const poll = createPoller();
    assert.equal(await poll(gladys, device, config), true);
    assert.equal(await poll(gladys, device, config), false);
    assert.equal(await poll(gladys, { external_id: 'other' }, config), false);
  } finally {
    await server.close();
  }
});
