export const host = '127.0.0.1';
export const database = 'getad_e2e_test';
export const user = 'getad_e2e';

export function connection(env) {
  const { E2E_DB_PORT: port, E2E_DATABASE_URL: url } = env;
  if (env.NODE_ENV !== 'test' || !/^[1-9]\d{3,4}$/.test(port) || Number(port) > 65535 ||
      typeof url !== 'string' || env.DATABASE_URL !== url ||
      !new RegExp(`^postgresql://${user}:[a-f0-9]{64}@127\\.0\\.0\\.1:${port}/${database}$`).test(url)) {
    throw new Error('Neveljavna povezava za lokalno testno bazo.');
  }
  return url;
}

export function localOrigin(port) {
  if (!/^[1-9]\d{3,4}$/.test(port) || Number(port) > 65535) throw new Error('Neveljavna vrata.');
  return `http://${host}:${port}`;
}
