const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role-delete')
    .setDescription('Retire un rôle à un utilisateur')
    .addUserOption(opt => opt.setName('user').setDescription('Utilisateur cible').setRequired(true))
    .addRoleOption(opt => opt.setName('role').setDescription('Rôle à retirer').setRequired(true)),
    // ❌ PAS de .setDefaultMemberPermissions()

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

    if (!user.roles.cache.has(role.id)) {
      return interaction.reply({ content: 'ℹ️ Ce membre n’a pas ce rôle.', ephemeral: true });
    }

    try {
      await user.roles.remove(role);
      const embed = new EmbedBuilder()
        .setTitle('✅ Rôle retiré')
        .setDescription(`Le rôle **${role.name}** a été retiré à ${user}.`)
        .setColor('Red')
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    } catch (err) {
      console.error(err);
      await interaction.reply({ content: '❌ Impossible de retirer le rôle.', ephemeral: true });
    }
  }
};
