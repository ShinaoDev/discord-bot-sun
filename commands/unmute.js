const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const addLog = require('../utils/addLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('🔊 Unmute un membre.')
    .addUserOption(option => 
      option.setName('membre').setDescription('👤 Membre à unmute').setRequired(true))
    .addStringOption(option =>
      option.setName('raison').setDescription('✍️ Raison du unmute').setRequired(false)),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction, client) {
    // 🔐 Vérifie si l'utilisateur a ModerateMembers
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.reply({
        content: '❌ Tu n’as pas la permission d’utiliser cette commande.',
        ephemeral: true
      });
    }

    const member = interaction.options.getMember('membre');
    const reason = interaction.options.getString('raison') || 'Aucune raison fournie';

    const mutedRole = interaction.guild.roles.cache.find(r => r.name === 'Muted');
    if (!mutedRole || !member.roles.cache.has(mutedRole.id)) {
      return interaction.reply({ content: '❌ Ce membre n’est pas mute ou le rôle Muted est introuvable.', ephemeral: true });
    }

    await member.roles.remove(mutedRole, reason);

    try {
      await member.send(`🔊 Tu as été **unmute** dans **${interaction.guild.name}**.\n📄 Raison : ${reason}`);
    } catch {
      console.log('❗ Impossible d’envoyer un MP au membre.');
    }

    await interaction.reply({ content: `✅ ${member} a été unmute.\n📄 Raison : **${reason}**` });

    // 🔔 Log dans le salon de logs
    const embed = new EmbedBuilder()
      .setColor('Green')
      .setTitle('🔊 Membre unmute')
      .addFields(
        { name: '👤 Membre', value: `${member.user.tag} (${member.id})`, inline: true },
        { name: '🛡️ Modérateur', value: `${interaction.user.tag}`, inline: true },
        { name: '📝 Raison', value: reason }
      )
      .setThumbnail(member.user.displayAvatarURL())
      .setTimestamp();

    await addLog(interaction.guild.id, client, embed);
  }
};
