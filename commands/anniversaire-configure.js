// commands/anniversaire-configure.js
const { SlashCommandBuilder } = require("discord.js");
const Birthday = require("../models/Birthday");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("anniversaire-configure")
    .setDescription("Définit le salon d'annonce des anniversaires")
    .addChannelOption(opt =>
      opt.setName("salon")
        .setDescription("Salon où seront envoyés les messages")
        .setRequired(true)),

  async execute(interaction) {
    if (!interaction.member.permissions.has("ManageGuild")) {
      return interaction.reply({ content: "❌ Tu n’as pas la permission d’utiliser cette commande.", ephemeral: true });
    }

    const channel = interaction.options.getChannel("salon");

    const result = await Birthday.updateMany(
      { guildId: interaction.guild.id },
      { channelId: channel.id }
    );

    await interaction.reply(`✅ Salon d'annonce mis à jour pour **${result.modifiedCount}** anniversaires.`);
  }
};
