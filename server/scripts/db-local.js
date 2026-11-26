import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { MongoBinary } from 'mongodb-memory-server';
import config from '../src/config/index.js';

async function startLocalMongo() {
  const uri = new URL(config.db.uri);
  if (
    config.server.env !== 'development' ||
    config.db.target !== 'local' ||
    uri.protocol !== 'mongodb:' ||
    !['127.0.0.1', 'localhost'].includes(uri.hostname) ||
    uri.username ||
    uri.password
  ) {
    throw new Error(
      'Use DB_TARGET=local with a loopback MongoDB URI and no credentials.'
    );
  }

  const port = uri.port || '27017';
  const directory = path.resolve(import.meta.dirname, '../data/store');
  const dbPath = path.join(directory, 'mongodb');
  const logPath = path.join(directory, 'mongodb.log');
  await mkdir(dbPath, { recursive: true });
  const binary = await MongoBinary.getPath();
  const child = spawn(
    binary,
    [
      '--dbpath',
      dbPath,
      '--bind_ip',
      '127.0.0.1',
      '--port',
      port,
      '--logpath',
      logPath,
      '--logappend',
    ],
    { stdio: 'inherit' }
  );

  const stop = () => child.kill('SIGTERM');
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  child.once('spawn', () => {
    console.log(
      'Starting local MongoDB on 127.0.0.1:' + port + '. Logs are in ' + logPath
    );
  });
  child.once('error', (error) => {
    console.error(
      'Could not launch MongoDB (' + (error.code ?? error.name) + ').'
    );
  });
  child.once('close', (code, signal) => {
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
    process.exitCode =
      code ?? (signal === 'SIGINT' || signal === 'SIGTERM' ? 0 : 1);
    if (process.exitCode) console.error('MongoDB stopped. Check ' + logPath);
  });
}

try {
  await startLocalMongo();
} catch (error) {
  console.error('Could not start local MongoDB.', error.message);
  process.exitCode = 1;
}
