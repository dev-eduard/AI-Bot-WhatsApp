const axios = require("axios");

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

function createGroqService(config, systemPrompt) {
  const conversationHistory = new Map();

  function getConversationId(userName, conversationId) {
    return conversationId || userName || "default";
  }

  function getHistoryForConversation(id) {
    return conversationHistory.get(id) || [];
  }

  function saveHistoryForConversation(id, history) {
    if (config.maxHistoryMessages === 0) {
      conversationHistory.delete(id);
      return;
    }

    const limitedHistory = history.slice(-config.maxHistoryMessages);
    conversationHistory.set(id, limitedHistory);
  }

  async function getAIResponse(userMessage, userName, conversationId) {
    try {
      const currentConversationId = getConversationId(userName, conversationId);
      const history = getHistoryForConversation(currentConversationId);
      const updatedHistory = [...history, { role: "user", content: userMessage }];

      const response = await axios.post(
        GROQ_API_URL,
        {
          model: config.groqModel,
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            ...updatedHistory,
          ],
          stream: false,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.groqApiKey}`,
          },
        },
      );

      const aiMessage = response.data.choices[0].message.content.trim();
      saveHistoryForConversation(currentConversationId, [
        ...updatedHistory,
        { role: "assistant", content: aiMessage },
      ]);
      return aiMessage;
    } catch (error) {
      console.error("\x1b[31mErro ao obter resposta da IA:", error.message);

      if (
        error.code === "ECONNREFUSED" ||
        error.message.includes("ECONNREFUSED")
      ) {
        return "Desculpe, o serviço de IA está temporariamente indisponível.";
      }

      if (error.response?.status === 401) {
        return "Erro de autenticação. Verifique sua chave de API Groq.";
      }

      return "Desculpe, não consegui processar sua mensagem no momento. Tente novamente.";
    }
  }

  async function checkGroqConnection() {
    try {
      await axios.post(
        GROQ_API_URL,
        {
          model: config.groqModel,
          messages: [
            {
              role: "user",
              content: "Olá",
            },
          ],
          max_tokens: 10,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.groqApiKey}`,
          },
        },
      );

      console.log("\x1b[32mConexão com Groq API estabelecida\x1b[0m");
      return true;
    } catch (error) {
      console.error("\x1b[31mErro ao conectar com Groq:", error.message);
      return false;
    }
  }

  return {
    getAIResponse,
    checkGroqConnection,
  };
}

module.exports = {
  createGroqService,
};
