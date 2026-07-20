const { Client, LocalAuth } = require("whatsapp-web.js");

function createClient(config) {
  const isLinux = process.platform === "linux";
  const chromiumArgs = [
    "--disable-dev-shm-usage",
    ...(isLinux ? ["--no-sandbox", "--disable-setuid-sandbox"] : []),
  ];

  return new Client({
    authStrategy: new LocalAuth({ clientId: config.sessionName }),
    puppeteer: {
      headless: true,
      args: chromiumArgs,
      protocolTimeout: 180000,
    },
    webVersionCache: {
      type: "remote",
      remotePath:
        "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.3000.1038189736-alpha.html",
    },
  });
}

module.exports = {
  createClient,
};
