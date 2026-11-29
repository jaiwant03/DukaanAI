const { env, isAiConfigured } = require('./config/env');
const { connectDatabase } = require('./config/db');
const { ensureDemoDataSeeded } = require('./scripts/seedDemoData');
const createApp = require('./app');

async function connectWithRetry(maxAttempts = 10, delayMs = 2500) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await connectDatabase(env.mongodbUri);
      console.log(`[DukaanAI] Connected to MongoDB (${env.mongodbUri})`);
      return;
    } catch (error) {
      console.warn(
        `[DukaanAI] MongoDB connection attempt ${attempt}/${maxAttempts} failed: ${error.message}`
      );
      if (attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function startServer() {
  try {
    await connectWithRetry();
    const seedResult = await ensureDemoDataSeeded();
    console.log(
      seedResult.seededProducts
        ? `[DukaanAI] Seeded "${seedResult.business.shopName}" with demo inventory.`
        : `[DukaanAI] Loaded existing store "${seedResult.business.shopName}".`
    );

    console.log(
      isAiConfigured()
        ? `[DukaanAI] Optional AI provider (${env.aiProvider || 'openai'}) configured alongside local parser.`
        : '[DukaanAI] Running in zero-key mode with deterministic local command parser.'
    );

    const app = createApp();
    app.listen(env.port, env.host, () => {
      console.log(`[DukaanAI] Backend API listening on http://${env.host}:${env.port}`);
    });
  } catch (error) {
    console.error('[DukaanAI] Fatal startup error:', error.message);
    process.exit(1);
  }
}

startServer();
