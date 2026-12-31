import { defineConfig, env } from 'prisma/config';

// Prisma 7 moved the datasource URL out of schema.prisma and into this file.
// Note: the Prisma 7 config loader does not read `.env` automatically
// (c12 is invoked with `dotenv: false`), so load it explicitly here so that
// `env('DATABASE_URL')` resolves for CLI commands such as migrate, studio
// and db push.
import 'dotenv/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
  },
});
