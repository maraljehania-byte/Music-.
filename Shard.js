require('dotenv').config();
const config = require("./src/config");
const { ClusterManager } = require("discord-hybrid-sharding");

const token = config.token || process.env.DISCORD_TOKEN || process.env.BOT_TOKEN || process.env.TOKEN;

if (!token) {
  console.error("[Startup] No Discord token found. Add it to src/config.json or set DISCORD_TOKEN/BOT_TOKEN/TOKEN in .env");
  process.exit(1);
}

const manager = new ClusterManager("./bot.js", {
  totalShards: "auto",
  shardsPerCluster: 1,
  mode: "process",
  token,
  respawn: true,
  restarts: {
    max: 5,
    interval: 1000,
  },
  execArgv: ["--no-warnings"],
});

manager.on("clusterCreate", (cluster) => {
console.log(`

  
    `);
  console.log(`[FFa1salMusic] Launched cluster ${cluster.id}`);
});

manager.spawn({ timeout: -1 });