// -----------------------------------------------------------------------------
// Local driver of a Hargassner pellet boiler.
//
// The boiler controller streams its live values on its LAN telnet port (23 by
// default), one line per second: `pm <v0> <v1> <v2> ...`, values separated by
// spaces. No login, no cloud. The position of each value depends on the
// controller firmware; the layout below is the one of the Nano-PK firmware
// V14_1HAR_q1 (the most common one).
// -----------------------------------------------------------------------------

import net from 'node:net';

// Position of each value in a `pm` line (analog channels).
export const CHANNELS = {
  boilerTemperature: 3, // TK, °C
  boilerTarget: 4, // TKsoll, °C
  returnTemperature: 5, // TRL, °C
  flueGasTemperature: 8, // TRG, °C
  oxygen: 1, // O2, %
  power: 20, // Leistung, %
  faultCode: 30, // Störungs Nr, 0 = no fault
  outdoorTemperature: 56, // Taus, °C
};

const CONNECT_TIMEOUT_MS = 10_000;

/**
 * Parse one telnet line. Returns `null` for anything that is not a `pm` line,
 * or when it is too short to hold the layout (another firmware).
 * A value that is not a number (e.g. a hexadecimal digital word) is `null`.
 * @param {string} line
 */
export function parsePmLine(line) {
  const parts = String(line).trim().split(/\s+/);
  if (parts[0] !== 'pm') {
    return null;
  }
  const values = parts.slice(1);
  const needed = Math.max(...Object.values(CHANNELS)) + 1;
  if (values.length < needed) {
    return null;
  }
  const snapshot = {};
  for (const [name, index] of Object.entries(CHANNELS)) {
    const number = Number(values[index].replace(',', '.'));
    snapshot[name] = Number.isFinite(number) ? number : null;
  }
  return snapshot;
}

/**
 * Open the telnet port, wait for the first valid `pm` line and close.
 * @param {{ host: string, port: number }} config
 * @param {{ connect?: typeof net.connect, timeoutMs?: number }} [options]
 * @returns {Promise<Record<string, number | null>>}
 */
export function readSnapshot(
  config,
  { connect = net.connect, timeoutMs = CONNECT_TIMEOUT_MS } = {},
) {
  return new Promise((resolve, reject) => {
    if (!config.host) {
      reject(new Error('No boiler address configured'));
      return;
    }
    const socket = connect({ host: config.host, port: config.port });
    let buffer = '';
    let done = false;
    const finish = (error, snapshot) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      socket.destroy();
      if (error) reject(error);
      else resolve(snapshot);
    };
    const timer = setTimeout(
      () => finish(new Error(`No data from ${config.host}:${config.port}`)),
      timeoutMs,
    );
    socket.setEncoding('latin1');
    socket.on('error', (error) => finish(error));
    socket.on('close', () => finish(new Error('Connection closed by the boiler')));
    socket.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const snapshot = parsePmLine(line);
        if (snapshot) {
          finish(null, snapshot);
          return;
        }
      }
    });
  });
}
