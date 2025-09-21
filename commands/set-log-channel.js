const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");
const GuildLogs = require("../models/GuildLogs");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("set-log-channel")
    .setDescription("Définit le salon pour les logs du serveur.")
    .addChannelOption(option =>
      option.setName("channel").setDescription("Salon texte").setRequired(true)
    ),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur a la permission de gérer le serveur
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return interaction.reply({
        content: "❌ Tu n’as pas la permission d’utiliser cette commande.",
        ephemeral: true
      });
    }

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
