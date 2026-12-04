import { createCareerOsServer } from './app.mjs';

const PORT = Number(process.env.PORT ?? process.env.CAREEROS_PORT ?? 8787);
const server = createCareerOsServer();

server.listen(PORT, '0.0.0.0', () => {
  const address = server.address();
  const listeningPort = typeof address === 'object' && address ? address.port : PORT;
  console.log(
    `CareerOS server listening on port ${listeningPort}; AI provider configured: ${server.aiStatus.configured} (${server.aiStatus.provider ?? 'none'}; ${server.aiStatus.engineCount} engines)`,
  );
});
