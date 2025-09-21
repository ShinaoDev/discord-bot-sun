const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const addLog = require('../utils/addLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('⚠️ Avertir un membre avec une raison.')
    .addUserOption(option =>
      option.setName('utilisateur')
        .setDescription('👤 Le membre à avertir')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('raison')
        .setDescription('📝 La raison de l\'avertissement')
        .setRequired(true)),
    // ❌ Retiré : .setDefaultMemberPermissions(...) → visible pour tous

  async execute(interaction, client) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return interaction.reply({
        content: '🚫 Tu n’as pas la permission de gérer les messages.',
        ephemeral: true
      });
    }

    const user = interaction.options.getUser('utilisateur');
    const reason = interaction.options.getString('raison');

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: '❌ Membre introuvable dans ce serveur.', ephemeral: true });
    }

    if (member.id === interaction.user.id) {
      return interaction.reply({ content: '❌ Tu ne peux pas t\'avertir toi-même.', ephemeral: true });
    }

    if (member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ content: '❌ Impossible d\'avertir un administrateur.', ephemeral: true });
    }

    // 📩 Envoi d'un MP au membre warn
    try {
      await user.send(`⚠️ Tu as reçu un avertissement sur **${interaction.guild.name}**.\n📝 Raison : ${reason}`);
    } catch {
      console.log('❗ Impossible d’envoyer un MP au membre.');
    }

    // ✅ Réponse publique
    await interaction.reply({
      content: `✅ Warn pour ${user}\n⚠️ Raison : ${reason}`,
      ephemeral: false
    });

    // 📋 Log dans le salon de logs
    const embed = new EmbedBuilder()
      .setColor('Yellow')
      .setTitle('⚠️ Avertissement')
      .addFields(
        { name: '👤 Membre', value: `${user.tag} (${user.id})`, inline: true },
        { name: '🛡️ Modérateur', value: `${interaction.user.tag}`, inline: true },
        { name: '📝 Raison', value: reason }
      )
      .setThumbnail(user.displayAvatarURL())
      .setTimestamp();

    await addLog(interaction.guild.id, client, embed);
  }
};
