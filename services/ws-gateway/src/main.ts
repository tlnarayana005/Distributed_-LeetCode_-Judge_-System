import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import Redis from 'ioredis';
import { createAdapter } from 'socket.io-redis';
import { logger } from './logger';
import { PORT, REDIS_URL } from './config';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  path: '/ws',
  cors: { origin: '*' },
});

const pubClient = new Redis(REDIS_URL);
const subClient = pubClient.duplicate();
io.adapter(createAdapter({ pubClient, subClient }));

io.on('connection', (socket) => {
  logger.info({ socketId: socket.id }, 'Client connected');

  socket.on('joinRoom', (room) => {
    socket.join(room);
    socket.emit('joinedRoom', room);
  });

  socket.on('disconnect', () => {
    logger.info({ socketId: socket.id }, 'Client disconnected');
  });
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

server.listen(PORT, () => {
  logger.info({ port: PORT }, 'WebSocket gateway listening');
});
