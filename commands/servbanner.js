const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("servbanner")
    .setDescription("Affiche la bannière du serveur"),

  async execute(interaction) {
    const guild = await interaction.client.guilds.fetch(interaction.guild.id);

    if (!guild.banner) {
      return interaction.reply("❌ Ce serveur n’a pas de bannière.");
    }

    const embed = new EmbedBuilder()
      .setTitle(`🖼️ Bannière de ${guild.name}`)
      .setImage(guild.bannerURL({ size: 1024 }))
      .setColor("Blurple");

    await interaction.reply({ embeds: [embed] });
  }
};
