const { SlashCommandBuilder, PermissionsBitField } = require("discord.js");
const UserXP = require("../models/UserXP");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("reset")
    .setDescription("🔄 Réinitialise l'XP d'un utilisateur")
    .addSubcommand(sub =>
      sub.setName("xp")
        .setDescription("Réinitialise l'XP d'un utilisateur")
        .addUserOption(opt =>
          opt.setName("utilisateur")
            .setDescription("L'utilisateur dont tu veux réinitialiser l'XP")
            .setRequired(false)
        )
    ),
    // ❌ Pas de .setDefaultMemberPermissions() → visible par tous

  async execute(interaction) {
    const targetUser = interaction.options.getUser("utilisateur") || interaction.user;
    const guildId = interaction.guild.id;

    // 🔐 Vérifie si l'utilisateur veut reset quelqu’un d’autre
    if (targetUser.id !== interaction.user.id &&
        !interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({
        content: "🚫 Tu n’as pas la permission de réinitialiser l'XP des autres.",
        ephemeral: true
      });
    }

    await UserXP.deleteOne({ userId: targetUser.id, guildId });

    await interaction.reply({
      content: `✅ L'XP de ${targetUser} a été réinitialisée.`,
      ephemeral: true
    });
  }
};
