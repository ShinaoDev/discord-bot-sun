const {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  PermissionFlagsBits
} = require('discord.js');
const TicketConfig = require('../models/TicketConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-tickets')
    .setDescription('🎫 Active le système de tickets et envoie le panneau')
    .addStringOption(option =>
      option.setName('staffrole')
        .setDescription('ID du rôle staff')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('categorie')
        .setDescription('ID de la catégorie où créer les tickets')
        .setRequired(true)),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur est admin
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: '❌ Tu n’as pas la permission d’utiliser cette commande.',
        ephemeral: true
      });
    }

    const guildId = interaction.guild.id;
    const staffRoleId = interaction.options.getString('staffrole');
    const categoryId = interaction.options.getString('categorie');

    await TicketConfig.findOneAndUpdate(
      { guildId },
      { staffRoleId, categoryId, activatedAt: new Date() },
      { upsert: true }
    );

    const embed = new EmbedBuilder()
      .setTitle('📬 Besoin d’aide ? Ouvre un ticket !')
      .setDescription(
        `Bienvenue dans le centre de support de **${interaction.guild.name}** !\n\n` +
        `🛠️ **Aide** — Pose tes questions, on est là pour toi\n` +
        `🧑‍💼 **Recrutement** — Tu veux rejoindre l’équipe ? C’est ici\n` +
        `⚠️ **Plainte** — Tu veux signaler un problème ? On t’écoute\n\n` +
        `> Clique sur le bouton correspondant à ta demande.\n> Un membre du staff te répondra rapidement.`
      )
      .setColor('#5865F2')
      .setImage('https://i.imgur.com/yourImage.png') // ← remplace par ton image
      .setFooter({ text: 'Support activé sur ce serveur' })
      .setTimestamp();

    const buttons = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_aide').setLabel('🛠️ Aide').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket_recrutement').setLabel('🧑‍💼 Recrutement').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('ticket_plainte').setLabel('⚠️ Plainte').setStyle(ButtonStyle.Danger)
    );

    try {
      await interaction.reply({ content: '✅ Système de tickets activé et panneau envoyé !', ephemeral: true });
      await interaction.channel.send({ embeds: [embed], components: [buttons] });
      console.log(`📤 Panneau de tickets envoyé dans ${interaction.channel.name}`);
    } catch (err) {
      console.error('❌ Erreur lors de l’envoi du panneau :', err);
      await interaction.followUp({ content: '❌ Impossible d’envoyer le panneau.', ephemeral: true });
    }
  }
};
