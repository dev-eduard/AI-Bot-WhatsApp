const qrcode = require("qrcode-terminal");

function registerLifecycleEvents(client, config) {
  client.on("qr", (qr) => {
    console.clear();
    console.log("\n\x1b[33mEscaneie o código QR abaixo com o WhatsApp\x1b[0m");
    qrcode.generate(qr, { small: true });
  });

  client.on("ready", () => {
    console.clear();
    console.log(`\x1b[32m${config.botName} está pronto e conectado!\x1b[0m`);
    console.log(`\x1b[32mModelo Groq: ${config.groqModel}\x1b[0m`);
  });

  client.on("auth_failure", (msg) => {
    console.error("\x1b[31mFalha na autenticação:", msg);
  });

  client.on("disconnected", (reason) => {
    console.log("\x1b[31mCliente desconectado:\x1b[0m", reason);
  });
}

module.exports = {
  registerLifecycleEvents,
};
