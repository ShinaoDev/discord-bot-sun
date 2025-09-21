const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");
const GuildConfig = require("../models/GuildConfig");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setup-welcome")
    .setDescription("🎉 Configure le salon d'accueil des nouveaux membres.")
    .addChannelOption(option =>
      option.setName("channel")
        .setDescription("Salon texte pour les messages de bienvenue")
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
      { $set: { welcomeChannel: channel.id } },
      { upsert: true }
    );

    await interaction.reply({
      content: `✅ Salon d'accueil défini sur ${channel}. Les nouveaux membres seront accueillis ici.`,
      ephemeral: true
    });
  }
};
