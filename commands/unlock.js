const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('🔓 Déverrouille ce salon (autorise les membres à envoyer des messages)')
    // ❌ Pas de .setDefaultMemberPermissions() → visible par tous

  ,
  async execute(interaction) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas la permission de déverrouiller les salons.',
        ephemeral: true
      });
    }

    const channel = interaction.channel;

    try {
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        SendMessages: true,
      });

      await interaction.reply(`🔓 Le salon **${channel.name}** est maintenant déverrouillé.`);
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: '❌ Une erreur est survenue lors du déverrouillage du salon.',
        ephemeral: true
      });
    }
  },
};
