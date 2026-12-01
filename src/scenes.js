// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions`, keyed by the same `key`. Scene triggers are fired
// by the device (see src/devices/boiler.js).

import { createLogger } from '@gladysassistant/integration-sdk';
import { readAndPublish } from './devices/boiler.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the boiler now and expose its main values to the next actions.
  async refresh_boiler(gladys, { config }) {
    logger.info('Scene action refresh_boiler');
    // No scene event here: an action must not trigger scenes (loop risk).
    const snapshot = await readAndPublish(gladys, config, { fireEvents: false });
    return {
      boiler_temperature: snapshot.boilerTemperature ?? null,
      power: snapshot.power ?? null,
      has_fault: (snapshot.faultCode ?? 0) > 0,
    };
  },
};
