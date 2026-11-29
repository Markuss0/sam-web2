function databaseConfig(env = process.env) {
  const names = ['SAM_DB_HOST', 'SAM_DB_USER', 'SAM_DB_PASSWORD', 'SAM_DB_NAME'];
  const missing = names.filter((name) => !env[name] || !env[name].trim());
  if (missing.length) {
    throw new Error(`Missing required server configuration: ${missing.join(', ')}`);
  }
  const port = Number(env.SAM_DB_PORT || 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SAM_DB_PORT must be an integer between 1 and 65535.');
  }
  return {
    host: env.SAM_DB_HOST,
    port,
    user: env.SAM_DB_USER,
    password: env.SAM_DB_PASSWORD,
    database: env.SAM_DB_NAME,
  };
}

module.exports = { databaseConfig };
