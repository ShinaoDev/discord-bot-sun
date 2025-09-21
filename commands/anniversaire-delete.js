const { SlashCommandBuilder } = require("discord.js");
const Birthday = require("../models/Birthday");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("anniversaire-delete")
    .setDescription("Supprime ton anniversaire de la base de données"),

  async execute(interaction) {
    const result = await Birthday.deleteOne({
      userId: interaction.user.id,
      guildId: interaction.guild.id,
    });

    if (result.deletedCount === 0) {
      return interaction.reply("❌ Aucun anniversaire trouvé à supprimer.");
    }

    await interaction.reply("✅ Ton anniversaire a été supprimé.");
  }
};
