const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const Birthday = require("../models/Birthday");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("anniversaire-liste")
    .setDescription("Affiche tous les anniversaires enregistrés dans ce serveur"),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const entries = await Birthday.find({ guildId });

    if (entries.length === 0) {
      return interaction.reply("📭 Aucun anniversaire enregistré dans ce serveur.");
    }

    const embed = new EmbedBuilder()
      .setTitle("🎂 Liste des anniversaires")
      .setColor("Purple")
      .setDescription(entries.map(e => `<@${e.userId}> → **${e.date}**`).join("\n"))
      .setFooter({ text: `Total : ${entries.length}` });

    await interaction.reply({ embeds: [embed] });
  }
};
