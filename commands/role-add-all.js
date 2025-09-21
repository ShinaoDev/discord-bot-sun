const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role-add-all')
    .setDescription('Ajoute un rôle à tous les membres du serveur')
    .addRoleOption(opt =>
      opt.setName('role')
        .setDescription('Rôle à ajouter à tous les membres')
        .setRequired(true)
    ),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur est admin
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '❌ Tu n’as pas la permission d’utiliser cette commande.',
        ephemeral: true
      });
    }

    const role = interaction.options.getRole('role');

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.reply({ content: '❌ Je n’ai pas la permission Gérer les rôles.', ephemeral: true });
    }

    if (role.position >= interaction.guild.members.me.roles.highest.position) {
      return interaction.reply({ content: '❌ Je ne peux pas gérer ce rôle car il est trop haut dans la hiérarchie.', ephemeral: true });
    }

    await interaction.reply({ content: `⏳ Ajout du rôle **${role.name}** à tous les membres...`, ephemeral: true });

    const members = await interaction.guild.members.fetch();
    const targets = members.filter(m => !m.user.bot && !m.roles.cache.has(role.id));

    let success = 0;
    let failed = 0;

    for (const member of targets.values()) {
      try {
        await member.roles.add(role, `Ajout global par ${interaction.user.tag}`);
        success++;
      } catch (err) {
        failed++;
      }
    }

    const embed = new EmbedBuilder()
      .setTitle('✅ Rôle ajouté à tous')
      .setDescription(`Le rôle **${role.name}** a été ajouté à tous les membres sans ce rôle.`)
      .addFields(
        { name: '✅ Succès', value: `${success} membres`, inline: true },
        { name: '❌ Échecs', value: `${failed} membres`, inline: true }
      )
      .setColor('Green')
      .setTimestamp();

    await interaction.followUp({ embeds: [embed], ephemeral: true });
  }
};
