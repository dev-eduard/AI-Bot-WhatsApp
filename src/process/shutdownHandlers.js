function registerShutdownHandlers(client) {
  const shutdown = async () => {
    console.clear();
    console.log("\x1b[31mBot encerrado\x1b[0m");
    await client.destroy();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = {
  registerShutdownHandlers,
};
