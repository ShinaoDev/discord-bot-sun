const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("vc")
    .setDescription("Affiche les membres actuellement en vocal"),

  async execute(interaction) {
    const membersInVC = interaction.guild.members.cache.filter(m => m.voice.channel);

    const embed = new EmbedBuilder()
      .setTitle("🎙️ Membres en vocal")
      .setColor("Blue")
      .setDescription(
        membersInVC.size > 0
          ? membersInVC.map(m => `• ${m.user.tag} dans ${m.voice.channel.name}`).join("\n")
          : "Aucun membre en vocal actuellement."
      )
      .setFooter({ text: `Total : ${membersInVC.size}` });

    await interaction.reply({ embeds: [embed] });
  }
};
