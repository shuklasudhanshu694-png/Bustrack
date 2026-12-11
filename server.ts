import { createServer } from 'http';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import { setupSocket } from './src/server/socket';

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOST || 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);
const origin = process.env.CORS_ORIGIN || `http://${hostname}:${port}`;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  const io = new SocketIOServer(httpServer, {
    path: '/api/socket',
    cors: { origin, credentials: true },
  });

  setupSocket(io);

  httpServer.listen(port, () => {
    console.log(`> BusTrack ready on http://${hostname}:${port}`);
  });
});
