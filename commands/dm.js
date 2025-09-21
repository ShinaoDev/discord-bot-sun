const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dm')
    .setDescription('📩 Envoie un message privé à un utilisateur via son ID')
    .addStringOption(option =>
      option.setName('id')
        .setDescription('ID de l\'utilisateur à contacter')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Message à envoyer en DM')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas la permission pour utiliser cette commande.',
        ephemeral: true
      });
    }

    const userId = interaction.options.getString('id');
    const messageToSend = interaction.options.getString('message');

    try {
      const user = await interaction.client.users.fetch(userId);

      if (!user) {
        return interaction.reply({
          content: '❌ Utilisateur introuvable.',
          ephemeral: true
        });
      }

      await user.send(messageToSend);

      await interaction.reply({
        content: `✅ Message envoyé à **${user.tag}** en DM.`,
        ephemeral: true
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi du DM :', error);
      await interaction.reply({
        content: '❌ Impossible d\'envoyer le DM. L\'ID est peut-être invalide ou les DMs sont fermés.',
        ephemeral: true
      });
    }
  }
};
