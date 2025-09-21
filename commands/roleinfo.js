const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("roleinfo")
    .setDescription("Affiche les infos d’un rôle")
    .addRoleOption(opt =>
      opt.setName("role")
        .setDescription("Rôle à inspecter")
        .setRequired(true)),

  async execute(interaction) {
    const role = interaction.options.getRole("role");

    const embed = new EmbedBuilder()
      .setTitle(`🛡️ Infos sur le rôle ${role.name}`)
      .setColor(role.color || "Grey")
      .addFields(
        { name: "🆔 ID", value: role.id, inline: true },
        { name: "🎨 Couleur", value: role.hexColor, inline: true },
        { name: "📌 Affiché séparément", value: role.hoist ? "Oui" : "Non", inline: true },
        { name: "🔔 Mentionnable", value: role.mentionable ? "Oui" : "Non", inline: true },
        { name: "📅 Créé le", value: `<t:${Math.floor(role.createdTimestamp / 1000)}:F>`, inline: false },
        { name: "🔐 Permissions", value: role.permissions.toArray().join(", ") || "Aucune", inline: false }
      );

    await interaction.reply({ embeds: [embed] });
  }
};
