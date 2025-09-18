const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Affiche les commandes disponibles selon vos permissions'),

  async execute(interaction) {
    const member = interaction.member;

    // Commandes accessibles à tous
    const basicCommands = [
      '`/level` - Voir votre niveau',
      '`/help` - Affiche cette aide',
    ];

    // Commandes XP
    const xpCommands = [
      '`/setup-xp` - Active le système d\'XP',
      '`/setup-levelup` - Définit le salon des messages de level-up',
      '`/setup-xp-afk` - Désactive l\'XP dans certains vocaux',
      '`/reset-xp` - Réinitialiser l’XP d’un membre',
    ];

    // Commandes Tickets
    const ticketCommands = [
      '`/setup-tickets` - Met en place les tickets (plainte, recrutement, partenariats)',
    ];

    // Commandes Logs
    const logCommands = [
      '`/setup-logs` - Active les logs de suppression, édition, ghost ping, vocaux',
    ];

    // Commandes Arrivées / Départs
    const welcomeCommands = [
      '`/setup-welcoms` - Message d’arrivée personnalisé',
      '`/setup-leaves` - Message de départ personnalisé',
    ];

    // Commandes Modération
    const modCommands = [
      '`/ban` - Bannir un membre',
      '`/kick` - Expulser un membre',
      '`/mute` - Mute un membre',
      '`/tempmute` - Temporairement mute un membre',
      '`/unmute` - Démute un membre',
      '`/tempban` - Bannir temporairement un membre',
      '`/warn` - Avertir un membre',
      '`/clear` - Réinitialise un salon',
      '`/purge` - Supprimer un nombre de messages',
      '`/lock` - Verrouiller un salon',
      '`/unlock` - Déverrouiller un salon',
      '`/say` - Faire parler le bot',
      '`/dm` - Envoyer un message privé à un utilisateur via son ID',
    ];

    const embed = new EmbedBuilder()
      .setTitle('📜 Commandes disponibles')
      .setColor(0x00AEFF)
      .setDescription('Voici les commandes que vous pouvez utiliser selon vos permissions.')
      .setFooter({ text: `Demandé par ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });

    // Ajout des commandes de base
    embed.addFields({ name: '🔁 Commandes de base', value: basicCommands.join('\n') });

    // Ajout des commandes XP si le membre a la permission de gérer les messages
    if (member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      embed.addFields({ name: '📊 Système d’XP', value: xpCommands.join('\n') });
    }

    // Ajout des commandes tickets si le membre peut gérer les canaux
    if (member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      embed.addFields({ name: '🎟️ Tickets', value: ticketCommands.join('\n') });
    }

    // Ajout des commandes logs si le membre est admin
    if (member.permissions.has(PermissionFlagsBits.Administrator)) {
      embed.addFields({ name: '📄 Logs', value: logCommands.join('\n') });
    }

    // Ajout des commandes de bienvenue/départ si le membre peut gérer le serveur
    if (member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      embed.addFields({ name: '👋 Arrivées / Départs', value: welcomeCommands.join('\n') });
    }

    // Ajout des commandes de modération si le membre peut bannir ou expulser
    if (
      member.permissions.has(PermissionFlagsBits.BanMembers) ||
      member.permissions.has(PermissionFlagsBits.KickMembers)
    ) {
      embed.addFields({ name: '🛠️ Modération', value: modCommands.join('\n') });
    }

    await interaction.reply({ embeds: [embed], ephemeral: false });
  },
};
