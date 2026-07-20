const { CONFIG, SYSTEM_PROMPT, validateConfig } = require("./src/config");
const { createGroqService } = require("./src/services/groq");
const { startBot } = require("./src/bot");

validateConfig(CONFIG);

const { checkGroqConnection, getAIResponse } = createGroqService(
  CONFIG,
  SYSTEM_PROMPT,
);

startBot(CONFIG, checkGroqConnection, getAIResponse);
