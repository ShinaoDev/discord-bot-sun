const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const addLog = require('../utils/addLog'); // 🔥 Import du système de log

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulse un membre du serveur.')
    .addUserOption(option =>
      option.setName('membre')
        .setDescription('Le membre à expulser')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('raison')
        .setDescription('Raison de l\'expulsion')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction, client) {
    const member = interaction.options.getUser('membre');
    const raison = interaction.options.getString('raison') || 'Aucune raison fournie';

    const guildMember = interaction.guild.members.cache.get(member.id);

    if (!guildMember) {
      return interaction.reply({ content: "❌ Membre introuvable sur ce serveur.", ephemeral: true });
    }

    if (!guildMember.kickable) {
      return interaction.reply({ content: "❌ Je ne peux pas expulser ce membre.", ephemeral: true });
    }

    try {
      // Envoi MP
      await member.send(`👢 Tu as été expulsé du serveur **${interaction.guild.name}**.\n📝 Raison : ${raison}`).catch(() => {});

      // Kick
      await guildMember.kick(raison);

      await interaction.reply(`👢 ${member.tag} a été expulsé.\n📝 Raison : ${raison}`);

      // 🔔 Log dans le salon de logs
      const embed = new EmbedBuilder()
        .setColor('Orange')
        .setTitle('👢 Membre expulsé')
        .addFields(
          { name: '👤 Membre', value: `${member.tag} (${member.id})`, inline: true },
          { name: '🛡️ Modérateur', value: `${interaction.user.tag}`, inline: true },
          { name: '📝 Raison', value: raison }
        )
        .setThumbnail(member.displayAvatarURL())
        .setTimestamp();

      await addLog(interaction.guild.id, client, embed);
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: "❌ Une erreur est survenue lors de l'expulsion.", ephemeral: true });
    }
  },
};
