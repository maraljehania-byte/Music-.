require('dotenv').config();
const fs = require('fs');

/**
 * Smart Entry Point
 * Automatically detects if running in Docker/Wispbyte or Local environment
 * - Docker/Wispbyte: Runs bot directly (bot.js)
 * - Local: Launches ClusterManager (Shard.js) for sharding
 * - With CLUSTER_MANAGER_MODE env: Runs bot directly (cluster child)
 */

// Check if we're in a Docker container or cluster child
const isDockerized = fs.existsSync('/.dockerenv') || process.env.DOCKERIZED === 'true';
const isClusterChild = process.env.CLUSTER_MANAGER_MODE !== undefined;

// If in Docker/Wispbyte or as cluster child, run bot directly
if (isDockerized || isClusterChild) {
  console.log("[Startup] Running bot directly...");
  require('./bot.js');
} else {
  // Local environment - use ClusterManager for sharding
  console.log("[Startup] Running with ClusterManager for sharding...");
  require('./Shard.js');
}
