const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("booster")
    .setDescription("Affiche la liste des boosters du serveur"),

  async execute(interaction) {
    const boosters = interaction.guild.members.cache.filter(m => m.premiumSince);

    const embed = new EmbedBuilder()
      .setTitle("🚀 Boosters du serveur")
      .setColor("Fuchsia")
      .setDescription(
        boosters.size > 0
          ? boosters.map(m => `• ${m.user.tag}`).join("\n")
          : "Aucun booster pour le moment 😢"
      )
      .setFooter({ text: `Total : ${boosters.size}` });

    await interaction.reply({ embeds: [embed] });
  }
};
