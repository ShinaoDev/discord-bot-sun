const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-xp')
    .setDescription('⚡ Configure le système d’XP pour les membres'),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur est admin
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '❌ Tu n’as pas la permission d’utiliser cette commande.',
        ephemeral: true
      });
    }

    // Embed explicatif
    const embed = new EmbedBuilder()
      .setTitle('⚡ Configuration du système d’XP')
      .setDescription(
        `Bienvenue dans le panneau de configuration XP !\n\n` +
        `Clique sur le bouton correspondant à l’action souhaitée :\n\n` +
        `▶️ **Activer** — Permet aux membres de gagner de l’XP\n` +
        `⏸️ **Désactiver** — Empêche les gains d’XP\n\n` +
        `Le système d’XP sera appliqué automatiquement à tous les salons textuels et vocaux activés.`
      )
      .setColor('Green')
      .setFooter({ text: 'Système XP' })
      .setTimestamp();

    // Boutons Activer / Désactiver
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('xp_enable')
        .setLabel('▶️ Activer')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('xp_disable')
        .setLabel('⏸️ Désactiver')
        .setStyle(ButtonStyle.Danger)
    );

    // Envoi du message
    await interaction.reply({ content: '✅ Panneau de configuration XP envoyé !', ephemeral: true });
    await interaction.channel.send({ embeds: [embed], components: [row] });
  }
};
