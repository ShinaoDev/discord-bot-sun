const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("servinfo")
    .setDescription("Affiche les infos du serveur"),

  async execute(interaction) {
    const guild = interaction.guild;

    const embed = new EmbedBuilder()
      .setTitle(`📊 Infos sur ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 1024 }))
      .setColor("Green")
      .addFields(
        { name: "👑 Owner", value: `<@${guild.ownerId}>`, inline: true },
        { name: "🆔 ID", value: guild.id, inline: true },
        { name: "📅 Créé le", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: false },
        { name: "👥 Membres", value: `${guild.memberCount}`, inline: true },
        { name: "🚀 Boosts", value: `${guild.premiumSubscriptionCount || 0}`, inline: true },
        { name: "📁 Catégories", value: `${guild.channels.cache.filter(c => c.type === 4).size}`, inline: true },
        { name: "💬 Textes", value: `${guild.channels.cache.filter(c => c.type === 0).size}`, inline: true },
        { name: "🔊 Vocaux", value: `${guild.channels.cache.filter(c => c.type === 2).size}`, inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  }
};
