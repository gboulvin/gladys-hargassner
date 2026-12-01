import net from 'node:net';

// A `pm` line in the V14_1HAR_q1 layout, with chosen values at known indexes.
export function pmLine(overrides = {}) {
  const values = Array.from({ length: 100 }, () => '0');
  const defaults = {
    1: '7.5',
    3: '65.2',
    4: '70',
    5: '55.1',
    8: '120',
    20: '48',
    30: '0',
    56: '4.5',
  };
  for (const [index, value] of Object.entries({ ...defaults, ...overrides })) {
    values[index] = String(value);
  }
  return `pm ${values.join(' ')}`;
}

// Loopback server standing in for the boiler (no external network).
export async function startFakeBoiler(getLine) {
  const server = net.createServer((socket) => {
    socket.on('error', () => {});
    socket.write(`${getLine()}\r\n`);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { port: server.address().port, close: () => new Promise((r) => server.close(r)) };
}
