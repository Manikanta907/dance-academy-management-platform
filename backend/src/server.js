import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocket } from './socket/socketHandler.js';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => callback(null, true),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  },
});

export const socketEmitter = initSocket(io);

async function startServer() {
  await connectDB();

  server.listen(env.PORT, () => {
    console.log(`🚀 Dance Academy Platform Backend running on port ${env.PORT}`);
    console.log(`📚 REST API Docs: http://localhost:${env.PORT}/api/docs`);
    console.log(`⚡ Socket.IO listening for real-time events`);
  });
}

startServer();
