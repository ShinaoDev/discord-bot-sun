const {
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');

const TicketConfig = require('../models/TicketConfig');
const Ticket = require('../models/Ticket');
const GuildSettings = require('../models/GuildSettings'); // Modèle pour stocker paramètres du serveur (XP)

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    try {
      if (!interaction.isButton() && !interaction.isModalSubmit()) return;

      console.log(`🔘 Interaction : ${interaction.customId}`);

      // ======== Gestion Tickets ========
      if (interaction.isButton() && interaction.customId.startsWith('ticket_')) {
        const config = await TicketConfig.findOne({ guildId: interaction.guild?.id });
        if (!config) return interaction.reply({ content: '❌ Le système de tickets n’est pas activé.', ephemeral: true });

        const types = {
          ticket_aide: 'aide',
          ticket_recrutement: 'recrutement',
          ticket_plainte: 'plainte',
        };

        const type = types[interaction.customId];
        if (!type) return;

        const username = interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '');
        const ticketName = `ticket-${type}-${username}-${interaction.user.id}`;
        const existing = interaction.guild.channels.cache.find(c => c.name === ticketName);

        if (existing) return interaction.reply({ content: '❌ Tu as déjà un ticket ouvert.', ephemeral: true });

        await interaction.deferReply({ ephemeral: true });

        const channel = await interaction.guild.channels.create({
          name: ticketName,
          type: ChannelType.GuildText,
          parent: config.categoryId,
          permissionOverwrites: [
            { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
            { id: config.staffRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
          ],
        });

        const embed = new EmbedBuilder()
          .setTitle(`🎫 Ticket ${type}`)
          .setDescription(`Ticket ouvert par <@${interaction.user.id}>.\nUn membre du staff va te répondre sous peu.`)
          .setColor('Blurple')
          .setTimestamp();

        const buttons = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('claim_ticket').setLabel('Claim').setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId('wake_user').setLabel('Wake Up User').setStyle(ButtonStyle.Secondary),
          new ButtonBuilder().setCustomId('close_ticket').setLabel('Close').setStyle(ButtonStyle.Danger)
        );

        await channel.send({ content: `<@&${config.staffRoleId}>`, embeds: [embed], components: [buttons] });

        await Ticket.create({ guildId: interaction.guild.id, channelId: channel.id, userId: interaction.user.id, type });

        return interaction.editReply({ content: `✅ Ticket créé : ${channel}` });
      }

      // ======== Claim Ticket ========
      if (interaction.isButton() && interaction.customId === 'claim_ticket') {
        const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
        if (!ticket) return interaction.reply({ content: '❌ Ticket introuvable en base.', ephemeral: true });
        if (ticket.status === 'claimed') return interaction.reply({ content: '📌 Ce ticket est déjà pris en charge.', ephemeral: true });

        await Ticket.updateOne({ channelId: interaction.channel.id }, { status: 'claimed', claimedBy: interaction.user.id });

        await interaction.channel.send({
          embeds: [new EmbedBuilder().setDescription(`✅ <@${interaction.user.id}> a pris en charge ce ticket.`).setColor('Green').setTimestamp()],
        });

        return interaction.reply({ content: 'Ticket pris en charge.', ephemeral: true });
      }

      // ======== Wake User ========
      if (interaction.isButton() && interaction.customId === 'wake_user') {
        const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
        if (!ticket) return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });

        const user = await interaction.guild.members.fetch(ticket.userId).catch(() => null);
        if (!user) return interaction.reply({ content: '❌ Utilisateur introuvable.', ephemeral: true });

        try {
          await user.send(`👋 Salut ! Un membre du staff t’a ping sur ton ticket.\n📍 Serveur : **${interaction.guild.name}**`);
          await interaction.reply({ content: '✅ DM envoyé à l’utilisateur.', ephemeral: true });
        } catch (err) {
          console.error('❌ Erreur envoi DM :', err);
          await interaction.reply({ content: '❌ Impossible d’envoyer le DM.', ephemeral: true });
        }
      }

      // ======== Close Ticket (Modal) ========
      if (interaction.isButton() && interaction.customId === 'close_ticket') {
        const modal = new ModalBuilder()
          .setCustomId('modal_close_ticket')
          .setTitle('Fermeture du ticket')
          .addComponents(
            new ActionRowBuilder().addComponents(
              new TextInputBuilder()
                .setCustomId('reason')
                .setLabel('Raison de la fermeture')
                .setStyle(TextInputStyle.Paragraph)
                .setPlaceholder('Exemple : Problème résolu, comportement inapproprié...')
                .setRequired(true)
            )
          );

        return interaction.showModal(modal);
      }

      if (interaction.isModalSubmit() && interaction.customId === 'modal_close_ticket') {
        const reason = interaction.fields.getTextInputValue('reason') || 'Aucune raison fournie';
        const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
        if (!ticket) return interaction.reply({ content: '❌ Ticket introuvable.', ephemeral: true });

        const messages = await interaction.channel.messages.fetch({ limit: 100 });
        const transcript = messages.reverse().map(msg => {
          const time = msg.createdAt.toLocaleString('fr-FR', { hour12: false });
          return `<div class="message"><span class="time">[${time}]</span> <span class="author">${msg.author.tag}</span> : <span class="content">${msg.cleanContent || "*[Pièce jointe / embed]*"}</span></div>`;
        }).join('\n');

        const html = `<html><head><meta charset="UTF-8"><title>Transcript</title><style>
          body { font-family: Arial, sans-serif; background: #2c2f33; color: #fff; padding: 10px; }
          h2 { color: #7289da; }
          .message { margin: 5px 0; padding: 5px; border-bottom: 1px solid #444; }
          .time { color: #aaa; font-size: 0.85em; margin-right: 6px; }
          .author { font-weight: bold; color: #00aff4; }
          .content { color: #ddd; }
        </style></head><body>
          <h2>Transcript du ticket ${interaction.channel.name}</h2>
          <p><strong>Raison de la fermeture :</strong> ${reason}</p>
          ${transcript}
        </body></html>`;

        const buffer = Buffer.from(html, 'utf-8');

        const creator = await interaction.guild.members.fetch(ticket.userId).catch(() => null);
        const claimer = ticket.claimedBy ? await interaction.guild.members.fetch(ticket.claimedBy).catch(() => null) : null;

        if (creator) {
          await creator.send({
            content: `📪 Votre ticket a été fermé.\n**Raison :** ${reason}\n📍 Serveur : **${interaction.guild.name}**`,
            files: [{ attachment: buffer, name: `transcript-${interaction.channel.name}.html` }],
          }).catch(() => {});
        }

        if (claimer && claimer.id !== creator?.id) {
          await claimer.send({
            content: `📬 Le ticket que vous avez pris en charge a été fermé.\n📍 Serveur : **${interaction.guild.name}**`,
            files: [{ attachment: buffer, name: `transcript-${interaction.channel.name}.html` }],
          }).catch(() => {});
        }

        await Ticket.updateOne({ channelId: interaction.channel.id }, { status: 'closed', closedAt: new Date() });

        await interaction.channel.send({
          embeds: [new EmbedBuilder().setDescription(`🔒 Ticket fermé. Raison : **${reason}**`).setColor('Red').setTimestamp()],
        });

        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);

        return interaction.reply({ content: '✅ Ticket fermé avec transcript envoyé.', ephemeral: true });
      }

      // ======== Gestion des boutons XP ========
      if (interaction.isButton() && (interaction.customId === 'xp_enable' || interaction.customId === 'xp_disable')) {
        const enabled = interaction.customId === 'xp_enable';

        // ✅ Mise à jour en DB avec "enabled"
        await GuildSettings.updateOne(
          { guildId: interaction.guild.id },
          { $set: { enabled } },
          { upsert: true }
        );

        await interaction.reply({
          content: enabled ? '⚡ XP activée !' : '⏸️ XP désactivée !',
          ephemeral: true
        });

        console.log(`XP ${enabled ? 'activée' : 'désactivée'} sur le serveur ${interaction.guild.name}`);
      }

    } catch (err) {
      console.error('❌ Erreur interactionCreate :', err);
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: '❌ Une erreur est survenue.', ephemeral: true });
      } else {
        await interaction.reply({ content: '❌ Une erreur est survenue.', ephemeral: true });
      }
    }
  },
};