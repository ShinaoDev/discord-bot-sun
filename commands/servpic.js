const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("servpic")
    .setDescription("Affiche l’icône du serveur"),

  async execute(interaction) {
    const guild = interaction.guild;

    if (!guild.icon) {
      return interaction.reply("❌ Ce serveur n’a pas d’icône.");
    }

    const embed = new EmbedBuilder()
      .setTitle(`🖼️ Icône de ${guild.name}`)
      .setImage(guild.iconURL({ size: 1024 }))
      .setColor("Blurple");

    await interaction.reply({ embeds: [embed] });
  }
};
