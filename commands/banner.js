const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("banner")
    .setDescription("Affiche la bannière d’un utilisateur")
    .addUserOption(opt =>
      opt.setName("user")
        .setDescription("Utilisateur ciblé")
        .setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser("user") || interaction.user;
    const member = await interaction.guild.members.fetch(user.id);
    const userData = await user.fetch();

    if (!userData.banner) {
      return interaction.reply("❌ Cet utilisateur n’a pas de bannière.");
    }

    const bannerURL = userData.bannerURL({ size: 1024 });

    const embed = new EmbedBuilder()
      .setTitle(`🖼️ Bannière de ${user.tag}`)
      .setImage(bannerURL)
      .setColor("Blurple");

    await interaction.reply({ embeds: [embed] });
  }
};