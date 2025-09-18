const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require("discord.js");
const { toggleEnabled } = require("../utils/xpMongo");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setup-xp")
    .setDescription("Activer ou désactiver le système d’XP sur ce serveur")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild),

  async execute(interaction) {
    const guildId = interaction.guild.id;

    // Vérification des permissions (runtime)
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return interaction.reply({
        content: "❌ Tu n’as pas la permission `Gérer le serveur` pour utiliser cette commande.",
        ephemeral: true,
      });
    }

    // ✅ On attend la promesse MongoDB
    const newState = await toggleEnabled(guildId);

    const embed = new EmbedBuilder()
      .setColor(newState ? 0x57F287 : 0xED4245)
      .setTitle("⚙️ Système d’XP")
      .setDescription(
        newState
          ? "✅ Le système d’XP est maintenant **activé** sur ce serveur."
          : "❌ Le système d’XP est maintenant **désactivé** sur ce serveur."
      )
      .setFooter({
        text: `Serveur : ${interaction.guild.name}`,
        iconURL: interaction.guild.iconURL() || undefined
      })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: false });
  }
};
