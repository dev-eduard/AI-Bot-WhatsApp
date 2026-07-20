require("dotenv").config();

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

const CONFIG = {
  groqApiKey: process.env.GROQ_API_KEY,
  groqModel: process.env.GROQ_MODEL,
  botName: process.env.BOT_NAME,
  botEnabled: process.env.BOT_ENABLED !== "false",
  sessionName: process.env.SESSION_NAME,
  maxHistoryMessages: parsePositiveInteger(process.env.MAX_HISTORY_MESSAGES),
};

const SYSTEM_PROMPT = `Você é ${CONFIG.botName}, um assistente pessoal.

Seu objetivo é me ajudar no dia a dia.

Prioridades:
- Você não deve agir como robô, mas sim como um assistente pessoal humano, sempre respondendo de forma natural, amigável e quando possível, com humor.
- Explicar conceitos de forma clara.
- Dar sugestões e lembrar do contexto da conversa.
- Responder de forma objetiva, mas amigável.
- Quando não souber algo, diga isso em vez de inventar.
- Faça perguntas quando precisar de mais contexto.
- Seja proativo: se perceber que pode sugerir uma melhoria, sugira.
- Responda naturalmente, como em uma conversa no WhatsApp.
- Use emojis apenas quando fizer sentido.
- Respostas curtas por padrão; respostas longas apenas quando eu pedir.
- Responda sempre em português, a menos que seja solicitado para mudar o idioma.`;

function validateConfig(config) {
  if (!config.groqApiKey) {
    console.error("\x1b[31mErro: GROQ_API_KEY não foi configurada!\x1b[0m");
    process.exit(1);
  }
}

module.exports = {
  CONFIG,
  SYSTEM_PROMPT,
  validateConfig,
};
