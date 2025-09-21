const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const addLog = require('../utils/addLog'); // 🔥 Import du système de log

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banni un membre du serveur.')
    .addUserOption(option =>
      option.setName('membre')
        .setDescription('Le membre à bannir')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('raison')
        .setDescription('Raison du ban')
        .setRequired(false)),

  async execute(interaction, client) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas les permissions pour utiliser cette commande.',
        ephemeral: true
      });
    }

    const member = interaction.options.getUser('membre');
    const raison = interaction.options.getString('raison') || 'Aucune raison fournie';

    const guildMember = interaction.guild.members.cache.get(member.id);

    if (!guildMember) {
      return interaction.reply({ content: "❌ Membre introuvable sur ce serveur.", ephemeral: true });
    }

    if (!guildMember.bannable) {
      return interaction.reply({ content: "❌ Je ne peux pas bannir ce membre.", ephemeral: true });
    }

    try {
      await member.send(`🔨 Tu as été banni du serveur **${interaction.guild.name}**.\n📝 Raison : ${raison}`).catch(() => {});
      
      await guildMember.ban({ reason: raison });

      await interaction.reply(`🔨 ${member.tag} a été banni.\n📝 Raison : ${raison}`);

      // 🔔 Log dans le salon de logs
      const embed = new EmbedBuilder()
        .setColor('DarkRed')
        .setTitle('🔨 Membre banni')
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
      await interaction.reply({ content: "❌ Une erreur est survenue lors du ban.", ephemeral: true });
    }
  },
};
