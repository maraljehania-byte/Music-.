/**
 * Session Manager for handling stale Lavalink sessions
 * Automatically cleans up and recovers from session errors
 */

class SessionManager {
  constructor(client) {
    this.client = client;
    this.staleSessions = new Map();
    this.retryAttempts = new Map();
    this.MAX_RETRIES = 3;
    this.CLEANUP_INTERVAL = 2 * 60 * 1000; // 2 minutes
    
    this.startCleanupInterval();
  }

  startCleanupInterval() {
    setInterval(() => this.cleanupStaleSessions(), this.CLEANUP_INTERVAL);
  }

  async handleSessionError(guildId, error) {
    if (!error?.message?.includes('Session not found') && error?.status !== 404) {
      return false; // Not a session error
    }

    console.log(`[SessionManager] Session error detected for guild ${guildId}`);
    
    try {
      await this.destroyPlayer(guildId);
      await this.cleanupGuildVoiceState(guildId);
      this.staleSessions.set(guildId, Date.now());
      return true;
    } catch (e) {
      console.error(`[SessionManager] Cleanup failed:`, e.message);
      return false;
    }
  }

  async destroyPlayer(guildId) {
    try {
      const player = this.client.manager.players.get(guildId);
      if (player) {
        try {
          await player.destroy();
        } catch (e) {
          // Player might already be destroyed
        }
        this.client.manager.players.delete(guildId);
      }
    } catch (e) {
      console.warn(`[SessionManager] Error destroying player:`, e.message);
    }
  }

  async cleanupGuildVoiceState(guildId) {
    try {
      // Remove from Shoukaku
      if (this.client.manager.shoukaku?.players?.has(guildId)) {
        await this.client.manager.shoukaku.leaveVoiceChannel(guildId).catch(() => {});
      }

      // Try to disconnect via Discord.js
      const guild = this.client.guilds.cache.get(guildId);
      if (guild?.members?.me?.voice?.channel) {
        await guild.members.me.voice.setChannel(null).catch(() => {});
      }
    } catch (e) {
      console.warn(`[SessionManager] Error cleaning up voice state:`, e.message);
    }
  }

  async cleanupStaleSessions() {
    const now = Date.now();
    const EXPIRY_TIME = 10 * 60 * 1000; // 10 minutes

    for (const [guildId, timestamp] of this.staleSessions) {
      if (now - timestamp > EXPIRY_TIME) {
        this.staleSessions.delete(guildId);
      }
    }
  }

  isStaleSession(guildId) {
    return this.staleSessions.has(guildId);
  }

  getRetryCount(guildId) {
    return this.retryAttempts.get(guildId) || 0;
  }

  incrementRetry(guildId) {
    const count = this.getRetryCount(guildId);
    this.retryAttempts.set(guildId, count + 1);
    
    if (count >= this.MAX_RETRIES) {
      this.retryAttempts.delete(guildId);
      return false; // Max retries reached
    }
    
    return true; // Can retry
  }

  resetRetries(guildId) {
    this.retryAttempts.delete(guildId);
  }
}

module.exports = SessionManager;
