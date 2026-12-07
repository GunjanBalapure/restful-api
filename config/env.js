const DEFAULT_PORT = 5000;
const MONGO_URI_PREFIXES = ['mongodb://', 'mongodb+srv://'];
const PLACEHOLDER_MONGO_URI = '<your_mongodb_connection_string>';

/**
 * Validate required and optional environment variables.
 * Throws an Error with all validation issues if any check fails.
 */
const validateEnv = (env = process.env) => {
  const errors = [];

  const rawMongoUri = typeof env.MONGO_URI === 'string' ? env.MONGO_URI.trim() : '';
  if (!rawMongoUri) {
    errors.push('MONGO_URI is not defined or is empty');
  } else if (rawMongoUri === PLACEHOLDER_MONGO_URI) {
    errors.push('MONGO_URI is still set to the example placeholder value');
  } else if (!MONGO_URI_PREFIXES.some((prefix) => rawMongoUri.startsWith(prefix))) {
    errors.push('MONGO_URI must start with "mongodb://" or "mongodb+srv://"');
  }

  let port = DEFAULT_PORT;
  const rawPort = env.PORT !== undefined ? String(env.PORT).trim() : '';
  if (rawPort !== '') {
    const parsedPort = Number(rawPort);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      errors.push('PORT must be an integer between 1 and 65535');
    } else {
      port = parsedPort;
    }
  }

  if (errors.length > 0) {
    throw new Error(`Environment configuration error:\n- ${errors.join('\n- ')}`);
  }

  return {
    port,
    mongoUri: rawMongoUri,
  };
};

if (require.main === module) {
  require('dotenv').config();
  try {
    const { port } = validateEnv();
    console.log(`Environment check passed (PORT=${port}, MONGO_URI=configured)`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { validateEnv };
