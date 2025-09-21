const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');
const addLog = require('../utils/addLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription("🔓 Débannir un utilisateur avec son ID")
    .addStringOption(option =>
      option.setName('userid')
        .setDescription("L'ID de l'utilisateur à débannir")
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('raison')
        .setDescription("Raison du débannissement")
        .setRequired(false)
    ),
    // ❌ Pas de .setDefaultMemberPermissions → visible pour tous

  async execute(interaction, client) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas la permission de débannir des membres.',
        ephemeral: true
      });
    }

    const userId = interaction.options.getString('userid');
    const reason = interaction.options.getString('raison') || "Aucune raison spécifiée.";

    try {
      const user = await interaction.guild.bans.fetch(userId);
      if (!user) {
        return interaction.reply({
          content: '❌ Cet utilisateur n’est pas banni.',
          ephemeral: true
        });
      }

      await interaction.guild.members.unban(userId, reason);

      await interaction.reply({
        content: `✅ <@${userId}> a été débanni avec succès.\n📝 Raison : ${reason}`,
        ephemeral: false
      });

      const embed = new EmbedBuilder()
        .setColor('Green')
        .setTitle('🔓 Membre débanni')
        .addFields(
          { name: '👤 Utilisateur', value: `${user.user.tag} (${user.user.id})`, inline: true },
          { name: '🛡️ Modérateur', value: `${interaction.user.tag}`, inline: true },
          { name: '📝 Raison', value: reason }
        )
        .setThumbnail(user.user.displayAvatarURL())
        .setTimestamp();

      await addLog(interaction.guild.id, client, embed);
    } catch (err) {
      console.error('Erreur lors du débannissement :', err);
      await interaction.reply({
        content: '❌ Une erreur est survenue. Assure-toi que l\'ID est correct et que l’utilisateur est bien banni.',
        ephemeral: true
      });
    }
  }
};
