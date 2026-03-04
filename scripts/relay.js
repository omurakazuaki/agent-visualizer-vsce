#!/usr/bin/env node

/**
 * Relay script for Claude Code hooks.
 * Reads JSON from stdin and forwards it to the Agent Visualizer WebSocket server.
 *
 * This script has NO external dependencies — it uses only Node.js built-in modules.
 * It always exits with code 0 to avoid interfering with Claude Code's operation.
 *
 * Port can be configured via AGENT_VISUALIZER_PORT environment variable (default: 19836).
 */

const http = require('http');

const PORT = parseInt(process.env.AGENT_VISUALIZER_PORT || '19836', 10);

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf-8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', () => resolve(''));

    // If stdin is empty or not piped, resolve after a short timeout
    setTimeout(() => resolve(data), 1000);
  });
}

/**
 * Minimal WebSocket client using raw TCP (no dependencies).
 * Implements just enough of RFC 6455 to send a single text frame.
 */
function sendViaWebSocket(data) {
  const net = require('net');
  const crypto = require('crypto');

  return new Promise((resolve) => {
    const key = crypto.randomBytes(16).toString('base64');
    const socket = net.createConnection({ host: '127.0.0.1', port: PORT }, () => {
      // Send HTTP upgrade request
      const request = [
        'GET / HTTP/1.1',
        `Host: 127.0.0.1:${PORT}`,
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Key: ${key}`,
        'Sec-WebSocket-Version: 13',
        '',
        '',
      ].join('\r\n');
      socket.write(request);
    });

    socket.on('data', (response) => {
      const responseStr = response.toString();
      if (!responseStr.includes('101')) {
        socket.destroy();
        resolve();
        return;
      }

      // Send data as a WebSocket text frame
      const payload = Buffer.from(data, 'utf-8');
      const mask = crypto.randomBytes(4);
      let frame;

      if (payload.length < 126) {
        frame = Buffer.alloc(6 + payload.length);
        frame[0] = 0x81; // FIN + text opcode
        frame[1] = 0x80 | payload.length; // MASK + length
        mask.copy(frame, 2);
        for (let i = 0; i < payload.length; i++) {
          frame[6 + i] = payload[i] ^ mask[i % 4];
        }
      } else if (payload.length < 65536) {
        frame = Buffer.alloc(8 + payload.length);
        frame[0] = 0x81;
        frame[1] = 0x80 | 126;
        frame.writeUInt16BE(payload.length, 2);
        mask.copy(frame, 4);
        for (let i = 0; i < payload.length; i++) {
          frame[8 + i] = payload[i] ^ mask[i % 4];
        }
      } else {
        // For very large payloads (unlikely in our case)
        frame = Buffer.alloc(14 + payload.length);
        frame[0] = 0x81;
        frame[1] = 0x80 | 127;
        frame.writeBigUInt64BE(BigInt(payload.length), 2);
        mask.copy(frame, 10);
        for (let i = 0; i < payload.length; i++) {
          frame[14 + i] = payload[i] ^ mask[i % 4];
        }
      }

      socket.write(frame, () => {
        // Send close frame
        const closeFrame = Buffer.alloc(6);
        closeFrame[0] = 0x88; // FIN + close opcode
        closeFrame[1] = 0x80; // MASK + 0 length
        mask.copy(closeFrame, 2);
        socket.write(closeFrame, () => {
          socket.end();
          resolve();
        });
      });
    });

    socket.on('error', () => resolve());
    socket.setTimeout(3000, () => {
      socket.destroy();
      resolve();
    });
  });
}

async function main() {
  try {
    const input = await readStdin();
    if (!input.trim()) {
      process.exit(0);
    }

    // Validate it's valid JSON
    JSON.parse(input);

    await sendViaWebSocket(input);
  } catch {
    // Always exit cleanly to not interfere with Claude Code
  }
  process.exit(0);
}

main();
