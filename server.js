const dotenv = require('dotenv');
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { validateEnv } = require('./config/env');
const itemRoutes = require('./routes/itemRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

dotenv.config();

const app = express();

app.use(express.json());
app.use('/api/items', itemRoutes);
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  let port;
  let mongoUri;
  try {
    ({ port, mongoUri } = validateEnv());
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  await connectDB(mongoUri);
  const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return server;
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
