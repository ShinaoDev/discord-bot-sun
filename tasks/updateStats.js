const ServerStatsConfig = require("../models/ServerStatsConfig");

module.exports = async (client) => {
  const configs = await ServerStatsConfig.find();

  for (const config of configs) {
    const guild = client.guilds.cache.get(config.guildId);
    if (!guild) continue;

    const online = guild.members.cache.filter(m => m.presence?.status === "online").size;
    const total = guild.memberCount;
    const boosts = guild.premiumSubscriptionCount || 0;

    const updateChannelName = async (id, name) => {
      const channel = guild.channels.cache.get(id);
      if (channel) await channel.setName(name).catch(() => null);
    };

    await updateChannelName(config.channels.online, `🟢 En ligne : ${online}`);
    await updateChannelName(config.channels.total, `👥 Membres : ${total}`);
    await updateChannelName(config.channels.boosts, `🚀 Boosts : ${boosts}`);
  }
};
