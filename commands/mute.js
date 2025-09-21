const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const addLog = require('../utils/addLog'); // 🔥 Import du système de log

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('🔇 Mute un membre de façon permanente.')
    .addUserOption(option => 
      option.setName('membre').setDescription('👤 Membre à mute').setRequired(true))
    .addStringOption(option =>
      option.setName('raison').setDescription('✍️ Raison du mute').setRequired(false)),

  async execute(interaction, client) {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.reply({
        content: '❌ Tu n’as pas la permission d’utiliser cette commande.',
        ephemeral: true
      });
    }

    const member = interaction.options.getMember('membre');
    const reason = interaction.options.getString('raison') || 'Aucune raison fournie';

    if (!member || !member.moderatable) {
      return interaction.reply({ content: '❌ Je ne peux pas mute ce membre.', ephemeral: true });
    }

    let mutedRole = interaction.guild.roles.cache.find(r => r.name === 'Muted');
    if (!mutedRole) {
      try {
        mutedRole = await interaction.guild.roles.create({
          name: 'Muted',
          permissions: [],
          reason: '🔧 Création du rôle Muted automatique'
        });

        interaction.guild.channels.cache.forEach(channel => {
          channel.permissionOverwrites.create(mutedRole, {
            SendMessages: false,
            Speak: false,
            Connect: false
          });
        });
      } catch (err) {
        console.error(err);
        return interaction.reply({ content: '⚠️ Erreur lors de la création du rôle Muted.', ephemeral: true });
      }
    }

    await member.roles.add(mutedRole, reason);

    try {
      await member.send(`🔇 Tu as été **mute** dans **${interaction.guild.name}**.\n📄 Raison : ${reason}`);
    } catch {
      console.log('❗ Impossible d’envoyer un MP au membre.');
    }

    await interaction.reply({ content: `✅ ${member} a été mute.\n📄 Raison : **${reason}**` });

    // 🔔 Log dans le salon de logs
    const embed = new EmbedBuilder()
      .setColor('Grey')
      .setTitle('🔇 Membre mute')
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
