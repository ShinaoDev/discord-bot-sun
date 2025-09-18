const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const UserXP = require("../models/UserXP");
const { getLevel } = require("../utils/xpMongo");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Affiche le classement des meilleurs XP du serveur"),

  async execute(interaction) {
    const guildId = interaction.guild.id;

    // 🔹 Récupère les 10 meilleurs utilisateurs du serveur
    const topUsers = await UserXP.find({ guildId })
      .sort({ xp: -1 })
      .limit(10);

    if (topUsers.length === 0) {
      return await interaction.reply({
        content: "📭 Personne n'a encore gagné d'XP sur ce serveur.",
        ephemeral: true
      });
    }

    // 🔹 Formatage du classement
    const leaderboard = await Promise.all(
      topUsers.map(async (user, index) => {
        const member = await interaction.guild.members.fetch(user.userId).catch(() => null);
        const username = member?.user.username || "Utilisateur inconnu";
        const level = getLevel(user.xp);
        return `**#${index + 1}** — ${username} • XP: ${user.xp} • Niveau: ${level}`;
      })
    );

    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle(`🏆 Leaderboard XP — ${interaction.guild.name}`)
      .setDescription(leaderboard.join("\n"))
      .setThumbnail(interaction.guild.iconURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: false });
  }
};
