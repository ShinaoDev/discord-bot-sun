const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ms = require('ms');
const addLog = require('../utils/addLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tempmute')
    .setDescription('⏳ Mute un membre temporairement.')
    .addUserOption(option =>
      option.setName('membre').setDescription('👤 Membre à mute').setRequired(true))
    .addStringOption(option =>
      option.setName('durée').setDescription('⏰ Durée (ex: 10m, 1h, 2d)').setRequired(true))
    .addStringOption(option =>
      option.setName('raison').setDescription('✍️ Raison du mute').setRequired(false)),
    // ❌ Pas de .setDefaultMemberPermissions → visible pour tous

  async execute(interaction, client) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas la permission de mute des membres.',
        ephemeral: true
      });
    }

    const member = interaction.options.getMember('membre');
    const durée = interaction.options.getString('durée');
    const reason = interaction.options.getString('raison') || 'Aucune raison fournie';

    const durationMs = ms(durée);
    if (!durationMs || isNaN(durationMs)) {
      return interaction.reply({ content: '❌ Durée invalide.', ephemeral: true });
    }

    let mutedRole = interaction.guild.roles.cache.find(r => r.name === 'Muted');
    if (!mutedRole) {
      try {
        mutedRole = await interaction.guild.roles.create({
          name: 'Muted',
          permissions: [],
          reason: '🔧 Création du rôle Muted automatique'
        });

        for (const channel of interaction.guild.channels.cache.values()) {
          await channel.permissionOverwrites.create(mutedRole, {
            SendMessages: false,
            Speak: false,
            Connect: false
          });
        }
      } catch (err) {
        console.error(err);
        return interaction.reply({ content: '⚠️ Erreur lors de la création du rôle Muted.', ephemeral: true });
      }
    }

    await member.roles.add(mutedRole, reason);

    try {
      await member.send(`⏳ Tu as été **temporairement mute** dans **${interaction.guild.name}** pour **${durée}**.\n📄 Raison : ${reason}`);
    } catch {
      console.log('❗ Impossible d’envoyer un MP au membre.');
    }

    await interaction.reply({ content: `✅ ${member} a été mute temporairement pour **${durée}**.\n📄 Raison : **${reason}**` });

    const muteEmbed = new EmbedBuilder()
      .setColor('Grey')
      .setTitle('⏳ Membre temporairement mute')
      .addFields(
        { name: '👤 Membre', value: `${member.user.tag} (${member.id})`, inline: true },
        { name: '🛡️ Modérateur', value: `${interaction.user.tag}`, inline: true },
        { name: '⏰ Durée', value: durée, inline: true },
        { name: '📝 Raison', value: reason }
      )
      .setThumbnail(member.user.displayAvatarURL())
      .setTimestamp();

    await addLog(interaction.guild.id, client, muteEmbed);

    // ⏰ Unmute automatique
    setTimeout(async () => {
      if (member.roles.cache.has(mutedRole.id)) {
        await member.roles.remove(mutedRole, '⏰ Fin du tempmute');
        try {
          await member.send(`🔊 Tu as été **unmute automatiquement** dans **${interaction.guild.name}** après **${durée}**.`);
        } catch {}

        const unmuteEmbed = new EmbedBuilder()
          .setColor('Green')
          .setTitle('🔊 Membre unmute automatiquement')
          .addFields(
            { name: '👤 Membre', value: `${member.user.tag} (${member.id})`, inline: true },
            { name: '⏰ Durée écoulée', value: durée }
          )
          .setThumbnail(member.user.displayAvatarURL())
          .setTimestamp();

        await addLog(interaction.guild.id, client, unmuteEmbed);
      }
    }, durationMs);
  }
};
