const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('say')
    .setDescription('Fait parler le bot dans le salon.')
    .addStringOption(option =>
      option.setName('message')
        .setDescription('Le message à envoyer')
        .setRequired(true)
    ),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur a la permission d'envoyer des messages en tant que bot
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return interaction.reply({
        content: '❌ Tu n’as pas la permission d’utiliser cette commande.',
        ephemeral: true
      });
    }

    const message = interaction.options.getString('message');

    await interaction.channel.send(message);
    await interaction.reply({ content: '✅ Message envoyé !', ephemeral: true });
  }
};
