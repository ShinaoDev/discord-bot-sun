const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('👢 Expulse un membre du serveur')
    .addUserOption(option =>
      option.setName('membre')
        .setDescription('Le membre à expulser')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('raison')
        .setDescription('Raison du kick')
        .setRequired(false)
    ),

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur a la permission KickMembers
    if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas les permissions pour utiliser cette commande.',
        ephemeral: true
      });
    }

    const target = interaction.options.getUser('membre');
    const member = interaction.guild.members.cache.get(target.id);
    const reason = interaction.options.getString('reason') || 'Aucune raison spécifiée';

    if (!member) {
      return interaction.reply({ content: '❌ Membre introuvable.', ephemeral: true });
    }

    try {
      await member.kick(reason);
      await interaction.reply(`✅ ${target.tag} a été expulsé.\n📄 Raison : ${reason}`);
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: '❌ Impossible d’expulser ce membre.', ephemeral: true });
    }
  }
};
