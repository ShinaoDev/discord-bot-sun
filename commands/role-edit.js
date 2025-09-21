const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("role-edit")
    .setDescription("Modifie un rôle existant")
    .addRoleOption(opt =>
      opt.setName("role").setDescription("Rôle à modifier").setRequired(true))
    .addStringOption(opt =>
      opt.setName("nom").setDescription("Nouveau nom").setRequired(false))
    .addStringOption(opt =>
      opt.setName("couleur").setDescription("Nouvelle couleur hexadécimale").setRequired(false))
    .addBooleanOption(opt =>
      opt.setName("mentionnable").setDescription("Mentionnable ?").setRequired(false)),

  async execute(interaction) {
    if (!interaction.member.permissions.has("ManageRoles")) {
      return interaction.reply({ content: "❌ Tu n’as pas la permission de modifier des rôles.", ephemeral: true });
    }

    const role = interaction.options.getRole("role");
    const name = interaction.options.getString("nom");
    const color = interaction.options.getString("couleur");
    const mentionable = interaction.options.getBoolean("mentionnable");

    try {
      await role.edit({
        name: name || role.name,
        color: color || role.color,
        mentionable: mentionable ?? role.mentionable,
        reason: `Modifié par ${interaction.user.tag} via /role-edit`,
      });

      await interaction.reply(`✅ Rôle **${role.name}** modifié avec succès.`);
    } catch (err) {
      console.error(err);
      await interaction.reply("❌ Une erreur est survenue lors de la modification du rôle.");
    }
  }
};
