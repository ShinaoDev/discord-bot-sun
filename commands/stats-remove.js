const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const ServerStatsConfig = require("../models/ServerStatsConfig");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("stats-remove")
    .setDescription("Supprime les salons vocaux stats et la configuration")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const config = await ServerStatsConfig.findOne({ guildId });

    if (!config) {
      return interaction.reply("❌ Aucun salon stats trouvé pour ce serveur.");
    }

    const deleted = [];

    for (const id of Object.values(config.channels)) {
      const channel = interaction.guild.channels.cache.get(id);
      if (channel) {
        await channel.delete().catch(() => null);
        deleted.push(channel.name);
      }
    }

    await ServerStatsConfig.deleteOne({ guildId });

    await interaction.reply(`✅ Salons supprimés : ${deleted.join(", ") || "aucun"}\n🧹 Configuration nettoyée.`);
  }
};
