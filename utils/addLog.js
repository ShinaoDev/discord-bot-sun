const GuildLogs = require("../models/GuildLogs");
const { EmbedBuilder } = require("discord.js");

async function addLog(logData) {
  const { guildId, client, embed, ...raw } = logData;

  // 📤 Si un embed est fourni → envoi dans le salon de logs
  if (embed && client) {
    const guildLog = await GuildLogs.findOne({ guildId });
    if (!guildLog || !guildLog.logChannel) return;

    const channel = client.channels.cache.get(guildLog.logChannel);
    if (channel) channel.send({ embeds: [embed] });
  }

  // 🗂️ Enregistrement du log brut dans MongoDB
  await GuildLogs.findOneAndUpdate(
    { guildId },
    { $push: { logs: raw } },
    { upsert: true, new: true }
  );
}

module.exports = addLog;
