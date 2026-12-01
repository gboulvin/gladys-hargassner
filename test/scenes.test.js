import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { pmLine, startFakeBoiler } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

test('refresh_boiler returns exactly the declared outputs and fires no event', async () => {
  const server = await startFakeBoiler(() => pmLine({ 30: 5 }));
  try {
    const gladys = createFakeGladys();
    const out = await SCENE_ACTIONS.refresh_boiler(gladys, {
      fields: {},
      config: normalizeConfig({ host: '127.0.0.1', port: server.port }),
    });
    const declared = manifest.scene_actions
      .find((a) => a.key === 'refresh_boiler')
      .outputs.map((o) => o.key);
    assert.deepEqual(Object.keys(out).sort(), declared.sort());
    assert.equal(out.boiler_temperature, 65.2);
    assert.equal(out.has_fault, true);
    assert.equal(gladys.fake.sceneEvents.length, 0);
  } finally {
    await server.close();
  }
});
