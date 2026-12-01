// -----------------------------------------------------------------------------
// Device type: PELLET BOILER (read-only sensors, polled over the local telnet
// stream). Also fires the scene triggers `boiler_fault`, `boiler_fault_cleared`
// and `boiler_offline` when the observed state changes.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { readSnapshot } from '../hargassner.js';

const DEVICE_TYPE = 'boiler';
const logger = createLogger({ name: DEVICE_TYPE });

// The controller exposes no serial number on this stream: one boiler per
// integration instance, with a fixed id (never derived from the IP address,
// which can change).
const PLATFORM_DEVICE_ID = 'main';

export const TRIGGERS = {
  FAULT: 'boiler_fault',
  FAULT_CLEARED: 'boiler_fault_cleared',
  OFFLINE: 'boiler_offline',
};

// Last observed situation, shared with the widget and scene actions.
export const status = { online: null, faultCode: 0, lastRead: null };

const sensor = (
  name,
  key,
  category,
  unit,
  min,
  max,
  type = DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
) => ({
  name,
  key,
  category,
  type,
  unit,
  min,
  max,
});

// `key` = key of the snapshot value, also the feature key.
const FEATURES = [
  sensor(
    'Boiler temperature',
    'boilerTemperature',
    DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
    DEVICE_FEATURE_UNITS.CELSIUS,
    0,
    120,
  ),
  sensor(
    'Return temperature',
    'returnTemperature',
    DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
    DEVICE_FEATURE_UNITS.CELSIUS,
    0,
    120,
  ),
  sensor(
    'Flue gas temperature',
    'flueGasTemperature',
    DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
    DEVICE_FEATURE_UNITS.CELSIUS,
    0,
    400,
  ),
  sensor(
    'Outdoor temperature',
    'outdoorTemperature',
    DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
    DEVICE_FEATURE_UNITS.CELSIUS,
    -50,
    60,
  ),
  sensor(
    'Boiler power',
    'power',
    DEVICE_FEATURE_CATEGORIES.LEVEL_SENSOR,
    DEVICE_FEATURE_UNITS.PERCENT,
    0,
    100,
  ),
  sensor(
    'Oxygen',
    'oxygen',
    DEVICE_FEATURE_CATEGORIES.LEVEL_SENSOR,
    DEVICE_FEATURE_UNITS.PERCENT,
    0,
    25,
  ),
  sensor(
    'Fault code',
    'faultCode',
    DEVICE_FEATURE_CATEGORIES.UNKNOWN,
    undefined,
    0,
    9999,
    DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
  ),
];

export const boiler = {
  key: DEVICE_TYPE,
  sceneTriggers: Object.values(TRIGGERS),

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureExternalId(gladys, key) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(key);
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Hargassner pellet boiler',
      external_id: ids.device,
      // Gladys polls once a minute; the user's interval is applied by the
      // poll dispatcher (createPoller in ./index.js).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: FEATURES.map(({ name, key, category, type, unit, min, max }) => ({
        name,
        external_id: ids.feature(key),
        category,
        type,
        ...(unit ? { unit } : {}),
        min,
        max,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      })),
    };
  },

  actions: {
    async test_connection(gladys, { config }) {
      logger.info('Action test_connection');
      const snapshot = await readSnapshot(config);
      return {
        en: `Boiler reachable: ${snapshot.boilerTemperature}°C in the boiler.`,
        fr: `Chaudière joignable : ${snapshot.boilerTemperature} °C dans la chaudière.`,
        de: `Kessel erreichbar: ${snapshot.boilerTemperature} °C im Kessel.`,
        es: `Caldera accesible: ${snapshot.boilerTemperature} °C en la caldera.`,
      };
    },
  },

  async onPoll(gladys, config) {
    await readAndPublish(gladys, config, { fireEvents: true });
  },
};

/**
 * Read the boiler, publish the states and (optionally) fire the scene events
 * for the transitions. A scene ACTION must pass `fireEvents: false`: firing an
 * event as the consequence of an action could loop through a scene.
 * Throws when the boiler cannot be read (after flagging it offline).
 */
export async function readAndPublish(gladys, config, { fireEvents = false } = {}) {
  let snapshot;
  try {
    snapshot = await readSnapshot(config);
  } catch (error) {
    const wasOnline = status.online !== false;
    status.online = false;
    if (fireEvents && wasOnline) {
      await gladys.publishSceneEvent(TRIGGERS.OFFLINE, { host: config.host });
    }
    throw error;
  }
  status.online = true;
  status.lastRead = Date.now();

  const states = FEATURES.filter(
    ({ key }) => snapshot[key] !== null && snapshot[key] !== undefined,
  ).map(({ key }) => ({
    device_feature_external_id: boiler.featureExternalId(gladys, key),
    state: snapshot[key],
  }));
  await gladys.publishStates(states);

  const code = snapshot.faultCode ?? 0;
  const previous = status.faultCode;
  status.faultCode = code;
  if (fireEvents && code !== previous) {
    if (code > 0) {
      await gladys.publishSceneEvent(TRIGGERS.FAULT, { fault_code: code });
    } else {
      await gladys.publishSceneEvent(TRIGGERS.FAULT_CLEARED, { previous_fault_code: previous });
    }
  }
  return snapshot;
}
