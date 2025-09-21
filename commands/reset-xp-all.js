const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const UserXP = require("../models/UserXP");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("reset-xp-all")
    .setDescription("Réinitialise l'XP de tous les membres du serveur")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator),

  async execute(interaction) {
    // Embed de confirmation
    const embed = new EmbedBuilder()
      .setTitle("⚠️ Confirmation requise")
      .setDescription("Êtes-vous sûr de vouloir **réinitialiser l'XP de tous les membres** ? Cette action est irréversible !")
      .setColor("Red");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("confirm_reset")
        .setLabel("Oui, réinitialiser")
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId("cancel_reset")
        .setLabel("Annuler")
        .setStyle(ButtonStyle.Secondary)
    );

    const message = await interaction.reply({ embeds: [embed], components: [row], ephemeral: true, fetchReply: true });

    const collector = message.createMessageComponentCollector({ time: 15000 }); // 15s pour répondre

    collector.on("collect", async i => {
      if (i.user.id !== interaction.user.id) return i.reply({ content: "❌ Ce n’est pas votre interaction.", ephemeral: true });

      if (i.customId === "confirm_reset") {
        await UserXP.deleteMany({ guildId: interaction.guild.id });
        await i.update({ content: "✅ Toutes les XP ont été réinitialisées.", embeds: [], components: [] });
      } else if (i.customId === "cancel_reset") {
        await i.update({ content: "❌ Réinitialisation annulée.", embeds: [], components: [] });
      }
      collector.stop();
    });

    collector.on("end", async collected => {
      if (!collected.size) {
        await interaction.editReply({ content: "⌛ Temps écoulé. Réinitialisation annulée.", embeds: [], components: [] });
      }
    });
  }
};
