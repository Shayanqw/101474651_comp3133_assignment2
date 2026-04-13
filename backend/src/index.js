require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { typeDefs } = require('./schema');
const { resolvers } = require('./resolvers');
const { getUserIdFromReq } = require('./auth');

const PORT = Number(process.env.PORT) || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/comp3133_assignment2';

function corsOptions() {
  const raw = process.env.CORS_ORIGIN;
  const list = raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : null;
  const allowLocalPorts = process.env.CORS_ALLOW_LOCALHOST_PORTS === '1';

  if (!list || list.length === 0) {
    return { origin: true, credentials: true };
  }

  if (!allowLocalPorts) {
    return { origin: list, credentials: true };
  }

  return {
    credentials: true,
    origin(origin, cb) {
      if (!origin) {
        cb(null, true);
        return;
      }
      if (list.includes(origin)) {
        cb(null, true);
        return;
      }
      try {
        const u = new URL(origin);
        if (u.protocol === 'http:' || u.protocol === 'https:') {
          if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
            cb(null, true);
            return;
          }
        }
      } catch {
        // ignore
      }
      cb(new Error('Not allowed by CORS'));
    },
  };
}

async function main() {
  await mongoose.connect(MONGO_URI);
  const app = express();
  app.use(cors(corsOptions()));
  app.use(express.json({ limit: '3mb' }));

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    formatError: (err) => {
      console.error(err);
      return err;
    },
  });
  await server.start();

  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => ({
        userId: getUserIdFromReq(req),
      }),
    })
  );

  app.get('/health', (_, res) => res.json({ ok: true }));

  app.listen(PORT, () => {
    console.log(`GraphQL ready at http://localhost:${PORT}/graphql`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
