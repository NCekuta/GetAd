import { Server } from 'node:http';
import { connection, host, localOrigin } from '../helpers/environment.js';

connection(process.env);
const api = localOrigin(process.env.PORT);
if (process.argv[2] === 'backend') {
  // Express v aplikaciji ne določi vmesnika. Omejitev velja samo v tem procesu.
  const listen = Server.prototype.listen;
  Server.prototype.listen = function (port, callback) {
    Server.prototype.listen = listen;
    return listen.call(this, Number(port), host, callback);
  };
  await import('../../backend/src/index.js');
} else {
  const { createServer } = await import('../../frontend/node_modules/vite/dist/node/index.js');
  const vite = await createServer({
    envDir: false,
    server: {
      host, port: Number(process.env.E2E_WEB_PORT), strictPort: true,
      proxy: { '/api': api },
    },
  });
  await vite.listen();
}
process.on('disconnect', () => process.exit());
