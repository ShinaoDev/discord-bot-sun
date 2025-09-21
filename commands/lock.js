const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('🔒 Verrouille ce salon (empêche les membres d’envoyer des messages)')
    // ❌ Pas de .setDefaultMemberPermissions() → visible par tous

  ,
  async execute(interaction) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas la permission de verrouiller les salons.',
        ephemeral: true
      });
    }

    const channel = interaction.channel;

    try {
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        SendMessages: false,
      });

      await interaction.reply(`🔒 Le salon **${channel.name}** est désormais verrouillé.`);
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: '❌ Une erreur est survenue lors du verrouillage du salon.',
        ephemeral: true
      });
    }
  },
};
