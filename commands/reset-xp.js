const { SlashCommandBuilder } = require("discord.js");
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

  async execute(interaction) {
    const targetUser = interaction.options.getUser("utilisateur") || interaction.user;
    const guildId = interaction.guild.id;

    // 🛡️ Optionnel : vérifie si l'utilisateur a les permissions
    if (targetUser.id !== interaction.user.id && !interaction.member.permissions.has("Administrator")) {
      return interaction.reply({ content: "❌ Tu n'as pas la permission de reset l'XP des autres.", flags: 64 });
    }

    await UserXP.deleteOne({ userId: targetUser.id, guildId });

    interaction.reply({
      content: `✅ L'XP de ${targetUser} a été réinitialisée.`,
      flags: 64
    });
  }
};
