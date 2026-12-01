import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { BOILER_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { status } from '../src/devices/boiler.js';
import { normalizeConfig } from '../src/config.js';
import { pmLine, startFakeBoiler } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[BOILER_STATUS_WIDGET];

test('the widget content is valid in every connection state', async () => {
  for (const [online, faultCode] of [
    [null, 0],
    [true, 0],
    [true, 7],
    [false, 0],
  ]) {
    Object.assign(status, { online, faultCode });
    const content = await widget.get(gladys, {});
    assert.deepEqual(validateWidgetContent(content), []);
  }
});

test('live tiles reference published features', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, normalizeConfig()).flatMap((d) =>
      d.features.map((f) => f.external_id),
    ),
  );
  const tiles = (await widget.get(gladys, {})).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(ids.has(tile.device_feature));
});

test('the refresh button reads the boiler; unknown actions throw', async () => {
  const server = await startFakeBoiler(() => pmLine());
  try {
    const config = normalizeConfig({ host: '127.0.0.1', port: server.port });
    const message = await widget.action(gladys, { actionKey: 'refresh', params: {}, config });
    assert.ok(message.en);
    await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }));
  } finally {
    await server.close();
  }
});

test('refreshWidgets nudges every widget', () => {
  assert.doesNotThrow(() => refreshWidgets(createFakeGladys()));
});
