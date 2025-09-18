const GuildLogs = require("../models/GuildLogs");
const { EmbedBuilder } = require("discord.js");

async function addLog(guildId, client, embed) {
  const guildLog = await GuildLogs.findOne({ guildId });
  if (!guildLog || !guildLog.logChannel) return;

  const channel = client.channels.cache.get(guildLog.logChannel);
  if (channel) channel.send({ embeds: [embed] });
}

module.exports = addLog;
