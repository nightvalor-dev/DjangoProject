import * as fs from 'fs';
import * as path from 'path';
import * as winston from 'winston';
import Transport from 'winston-transport';

const { combine, timestamp, json, colorize, printf } = winston.format;

// Winston's built-in File transport buffers writes in a Node.js stream, so
// individual log entries can sit in memory until the buffer fills. This
// transport writes synchronously on every entry so Promtail sees the data
// immediately without waiting for a flush.
class SyncFileTransport extends Transport {
  constructor(
    private readonly filename: string,
    opts?: Transport.TransportStreamOptions,
  ) {
    super(opts);
    fs.mkdirSync(path.dirname(filename), { recursive: true });
  }

  log(info: any, callback: () => void) {
    fs.appendFileSync(this.filename, JSON.stringify(info) + '\n');
    setImmediate(() => this.emit('logged', info));
    callback();
  }
}

const consoleFormat = combine(
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  colorize({ all: true }),
  printf(({ timestamp, level, message, context }) =>
    `${timestamp} [${context ?? 'App'}] ${level}: ${message}`,
  ),
);

export const winstonConfig: winston.LoggerOptions = {
  transports: [
    new winston.transports.Console({ format: consoleFormat }),
    new SyncFileTransport('logs/app.log', {
      format: combine(timestamp(), json()),
    }),
  ],
};
