const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");
const GuildConfig = require("../models/GuildConfig");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setup-goodbye")
    .setDescription("👋 Configure le salon de départ des membres.")
    .addChannelOption(option =>
      option.setName("channel")
        .setDescription("Salon texte pour les messages de départ")
        .setRequired(true)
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
      return interaction.reply({ content: "❌ Ce n’est pas un salon texte.", ephemeral: true });
    }

    await GuildConfig.updateOne(
      { guildId: interaction.guild.id },
      { $set: { goodbyeChannel: channel.id } },
      { upsert: true }
    );

    await interaction.reply({
      content: `✅ Salon de départ défini sur ${channel}. Les messages de départ seront envoyés ici.`,
      ephemeral: true
    });
  }
};
