const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role-add')
    .setDescription('Ajoute un rôle à un utilisateur')
    .addUserOption(opt => opt.setName('user').setDescription('Utilisateur cible').setRequired(true))
    .addRoleOption(opt => opt.setName('role').setDescription('Rôle à ajouter').setRequired(true)),

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur a la permission de gérer les rôles
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.reply({
        content: '❌ Tu n’as pas la permission d’utiliser cette commande.',
        ephemeral: true
      });
    }

    const user = interaction.options.getMember('user');
    const role = interaction.options.getRole('role');

    if (!user || !role) {
      return interaction.reply({ content: '❌ Utilisateur ou rôle introuvable.', ephemeral: true });
    }

    if (user.roles.cache.has(role.id)) {
      return interaction.reply({ content: 'ℹ️ Ce membre a déjà ce rôle.', ephemeral: true });
    }

    try {
      await user.roles.add(role);
      const embed = new EmbedBuilder()
        .setTitle('✅ Rôle ajouté')
        .setDescription(`Le rôle **${role.name}** a été ajouté à ${user}.`)
        .setColor('Green')
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    } catch (err) {
      console.error(err);
      await interaction.reply({ content: '❌ Impossible d’ajouter le rôle.', ephemeral: true });
    }
  }
};
