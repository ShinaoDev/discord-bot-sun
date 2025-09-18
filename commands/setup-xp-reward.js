const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField, ChannelType } = require("discord.js");
const GuildConfig = require("../models/GuildConfig");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setup-xp-reward")
    .setDescription("Définit le salon où seront envoyés les messages de level-up")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
    .addChannelOption(option =>
      option
        .setName("salon")
        .setDescription("Salon texte ou annonce")
        .setRequired(true)
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel("salon");

    if (!channel || !(channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement)) {
      return interaction.reply({
        content: "⚠️ Le salon sélectionné n’est pas un salon texte valide.",
        ephemeral: true,
      });
    }

    try {
      await GuildConfig.findOneAndUpdate(
        { guildId: interaction.guild.id },
        { $set: { rewardChannel: channel.id } },
        { upsert: true }
      );

      const embed = new EmbedBuilder()
        .setColor(0x9B59B6)
        .setTitle("🎉 Salon de récompenses défini")
        .setDescription(`Les messages de **level-up** seront envoyés dans ${channel}.`)
        .setFooter({ text: `Salon : ${channel.name}`, iconURL: interaction.guild.iconURL() })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: false });
    } catch (err) {
      console.error("❌ Erreur MongoDB :", err);
      await interaction.reply({
        content: "Une erreur est survenue lors de la configuration du salon XP.",
        ephemeral: true,
      });
    }
  }
};
