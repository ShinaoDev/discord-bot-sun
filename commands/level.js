const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getUserXP, getLevel } = require("../utils/xpMongo");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("level")
    .setDescription("Affiche ton niveau et ton XP actuel"),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;

    // ✅ On attend la promesse
    const xp = await getUserXP(guildId, userId);
    const level = getLevel(xp);

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`📊 Niveau de ${interaction.user.username}`)
      .addFields(
        { name: "XP", value: `${xp}`, inline: true },
        { name: "Niveau", value: `${level}`, inline: true }
      )
      .setThumbnail(interaction.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: false });
  }
};
