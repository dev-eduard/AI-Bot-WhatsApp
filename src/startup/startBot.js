const fs = require("node:fs/promises");
const path = require("node:path");
const { createClient } = require("../client/createClient");
const { registerLifecycleEvents } = require("../events/lifecycleEvents");
const { registerMessageHandler } = require("../handlers/messageHandler");
const { registerShutdownHandlers } = require("../process/shutdownHandlers");

function isFrameDetachedError(error) {
  return (
    error?.message?.includes("Navigating frame was detached") ||
    error?.cause?.message?.includes("LifecycleWatcher disposed")
  );
}

async function clearWhatsAppCache() {
  const cachePath = path.resolve(process.cwd(), ".wwebjs_cache");
  await fs.rm(cachePath, { recursive: true, force: true });
}

async function initializeClientWithRecovery(config, getAIResponse) {
  let client = createClient(config);
  registerLifecycleEvents(client, config);
  registerMessageHandler(client, config, getAIResponse);

  try {
    await client.initialize();
    return client;
  } catch (error) {
    if (!isFrameDetachedError(error)) {
      throw error;
    }

    console.warn(
      "\x1b[33mFalha ao carregar sessão do WhatsApp. Limpando cache e tentando novamente...\x1b[0m",
    );
    await client.destroy();
    await clearWhatsAppCache();

    client = createClient(config);
    registerLifecycleEvents(client, config);
    registerMessageHandler(client, config, getAIResponse);
    await client.initialize();
    return client;
  }
}

async function startBot(config, checkGroqConnection, getAIResponse) {
  try {
    console.log("\x1b[33mVerificando conexão com Groq\x1b[0m");
    await checkGroqConnection();

    console.log("\x1b[33mIniciando o cliente WhatsApp\x1b[0m");
    const client = await initializeClientWithRecovery(config, getAIResponse);
    registerShutdownHandlers(client);
  } catch (error) {
    console.error("\x1b[31mErro ao iniciar o bot:\x1b[0m", error);
    process.exit(1);
  }
}

module.exports = {
  startBot,
};
