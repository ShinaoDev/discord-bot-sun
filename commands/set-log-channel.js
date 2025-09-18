const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");
const GuildLogs = require("../models/GuildLogs");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("set-log-channel")
    .setDescription("Définit le salon pour les logs du serveur.")
    .addChannelOption(option =>
      option.setName("channel").setDescription("Salon texte").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const channel = interaction.options.getChannel("channel");
    if (channel.type !== ChannelType.GuildText) {
      return interaction.reply({ content: "❌ Salon invalide.", ephemeral: true });
    }

    await GuildLogs.updateOne(
      { guildId: interaction.guild.id },
      { $set: { logChannel: channel.id } },
      { upsert: true }
    );

    await interaction.reply({ content: `✅ Salon des logs défini sur ${channel}`, ephemeral: true });
  }
};
