const { SlashCommandBuilder } = require("discord.js");
const Birthday = require("../models/Birthday");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("anniversaire-config")
    .setDescription("Modifie ta date d'anniversaire")
    .addStringOption(opt =>
      opt.setName("date")
        .setDescription("Nouvelle date au format JJ-MM")
        .setRequired(true)),

  async execute(interaction) {
    const date = interaction.options.getString("date");

    await Birthday.findOneAndUpdate(
      { userId: interaction.user.id, guildId: interaction.guild.id },
      { date },
      { upsert: true }
    );

    await interaction.reply(`✅ Ton anniversaire a été mis à jour pour le **${date}**.`);
  }
};
