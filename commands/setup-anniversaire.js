const { SlashCommandBuilder } = require("discord.js");
const Birthday = require("../models/Birthday");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setup-anniversaire")
    .setDescription("Enregistre ta date d'anniversaire")
    .addStringOption(opt =>
      opt.setName("date")
        .setDescription("Ta date au format JJ-MM")
        .setRequired(true)),

  async execute(interaction) {
    const date = interaction.options.getString("date");

    await Birthday.findOneAndUpdate(
      { userId: interaction.user.id, guildId: interaction.guild.id },
      { date },
      { upsert: true }
    );

    await interaction.reply(`✅ Ton anniversaire a été enregistré pour le **${date}**.`);
  }
};
