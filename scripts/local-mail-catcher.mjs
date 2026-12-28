/**
 * Tiny SMTP catcher for LOCAL admin sign-in only.
 *
 * The API refuses to start an admin login challenge unless the 6-digit code can
 * be emailed (admin-otp.service.ts -> email.service.ts). This gives a local
 * development machine an inbox without needing Brevo/SMTP credentials:
 * nodemailer talks to 127.0.0.1:1025, and the code lands in .local-otp.txt.
 *
 * Usage:  node scripts/local-mail-catcher.mjs
 * Stop:   Ctrl+C
 *
 * Not a real mail server: no auth, no TLS, no relay, no persistence beyond the
 * last code. Never run it on a public interface or in a deployment.
 */

import net from 'node:net';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OTP_FILE = path.join(ROOT, '.local-otp.txt');
const PORT = 1025;

const server = net.createServer((socket) => {
  let buffer = '';
  let inData = false;
  let message = '';

  const send = (text) => socket.write(`${text}\r\n`);

  send('220 localhost ESMTP toocki-local-catcher');
  socket.setEncoding('utf8');

  socket.on('data', (chunk) => {
    buffer += chunk;

    let newline;
    while ((newline = buffer.indexOf('\r\n')) !== -1) {
      const line = buffer.slice(0, newline);
      buffer = buffer.slice(newline + 2);

      if (inData) {
        if (line === '.') {
          inData = false;
          const match = message.match(/verification code is (\d{6})/);
          const code = match?.[1] ?? null;

          if (code) {
            const text = `Toocki Bangladesh Admin verification code: ${code}\nReceived: ${new Date().toLocaleString()}\n`;
            void writeFile(OTP_FILE, text, 'utf8');
            console.log(`[mail] OTP captured -> ${OTP_FILE}`);
          } else {
            console.log('[mail] message received, but no verification code found');
          }

          message = '';
          send('250 OK: message accepted');
        } else {
          message += `${line}\n`;
        }
        continue;
      }

      const command = line.split(' ')[0].toUpperCase();

      switch (command) {
        case 'EHLO':
        case 'HELO':
          send('250-localhost');
          send('250 OK');
          break;
        case 'MAIL':
        case 'RCPT':
        case 'RSET':
        case 'NOOP':
          send('250 OK');
          break;
        case 'DATA':
          inData = true;
          message = '';
          send('354 End data with <CR><LF>.<CR><LF>');
          break;
        case 'QUIT':
          send('221 Bye');
          socket.end();
          break;
        default:
          send('250 OK');
      }
    }
  });

  socket.on('error', () => undefined);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[mail] local SMTP catcher listening on 127.0.0.1:${PORT}`);
  console.log(`[mail] OTP codes will be written to ${OTP_FILE}`);
});
