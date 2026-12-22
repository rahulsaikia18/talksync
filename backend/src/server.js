import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';
import { setupSocketHandlers } from './sockets/socketHandler.js';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.clientUrl,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  maxHttpBufferSize: 10 * 1024 * 1024, // 10 MB for audio chunks
});

setupSocketHandlers(io);

const startServer = async () => {
  await connectDB();
  server.listen(env.port, () => {
    console.log(`TalkSync AI server running on http://localhost:${env.port}`);
  });
};

startServer();
