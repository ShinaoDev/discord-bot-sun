const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("role-delete-server")
    .setDescription("Supprime un rôle du serveur")
    .addRoleOption(opt =>
      opt.setName("role").setDescription("Rôle à supprimer").setRequired(true)),

  async execute(interaction) {
    if (!interaction.member.permissions.has("ManageRoles")) {
      return interaction.reply({ content: "❌ Tu n’as pas la permission de supprimer des rôles.", ephemeral: true });
    }

    const role = interaction.options.getRole("role");

    try {
      await role.delete(`Supprimé par ${interaction.user.tag} via /role-delete`);
      await interaction.reply(`✅ Rôle **${role.name}** supprimé avec succès.`);
    } catch (err) {
      console.error(err);
      await interaction.reply("❌ Une erreur est survenue lors de la suppression du rôle.");
    }
  }
};
