function registerMessageHandler(client, config, getAIResponse) {
  client.on("message", async (message) => {
    try {
      if (!config.botEnabled) return;

      if (message.from === "status@broadcast") return;

      if (message.from.endsWith("@g.us")) return;

      if (message.fromMe) return;
      if (message.type === "call") {
        await message.reply(
          "Desculpe, mas não posso atender chamadas de voz. Por favor, envie uma mensagem de texto.",
        );
        return;
      }

      if (
        message.type === "image" ||
        message.type === "video" ||
        message.type === "audio" ||
        message.type === "document" ||
        message.type === "sticker" ||
        message.type === "location" ||
        message.type === "vcard" ||
        message.type === "list_response" ||
        message.type === "buttons_response"
      ) {
        await message.reply(
          "Desculpe, mas não posso processar mensagens de tipo " +
            message.type +
            ". Por favor, envie uma mensagem de texto.",
        );
        return;
      }

      let contactName;
      try {
        const contact = await message.getContact();
        contactName = contact.name || contact.pushname;
      } catch (contactError) {
        console.warn(
          "\x1b[33mNão foi possível obter os dados do contato (seguindo sem o nome):\x1b[0m",
          contactError.message,
        );
      }

      try {
        const chat = await message.getChat();
        await chat.sendStateTyping();
      } catch (chatError) {
      }

      const aiResponse = await getAIResponse(
        message.body,
        contactName,
        message.from,
      );

      if (aiResponse) {
        await message.reply(aiResponse);
      }
    } catch (error) {
      console.error("\x1b[31mErro ao processar mensagem:\x1b[0m", error);
      try {
        await message.reply(
          "Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.",
        );
      } catch (replyError) {
        console.error(
          "\x1b[31mErro ao enviar mensagem de erro:\x1b[0m",
          replyError,
        );
      }
    }
  });
}

module.exports = {
  registerMessageHandler,
};
