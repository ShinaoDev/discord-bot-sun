const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("role-create")
    .setDescription("Crée un rôle sans permissions")
    .addStringOption(opt =>
      opt.setName("nom")
        .setDescription("Nom du rôle")
        .setRequired(true))
    .addStringOption(opt =>
      opt.setName("couleur")
        .setDescription("Couleur hexadécimale (ex: #ff0000)")
        .setRequired(false))
    .addBooleanOption(opt =>
      opt.setName("mentionnable")
        .setDescription("Le rôle peut-il être mentionné ?")
        .setRequired(false))
    .addBooleanOption(opt =>
      opt.setName("affichage")
        .setDescription("Afficher séparément dans la liste des membres ?")
        .setRequired(false)),

  async execute(interaction) {
    if (!interaction.member.permissions.has("ManageRoles")) {
      return interaction.reply({ content: "❌ Tu n’as pas la permission de créer des rôles.", ephemeral: true });
    }

    const name = interaction.options.getString("nom");
    const color = interaction.options.getString("couleur") || "#000000";
    const mentionable = interaction.options.getBoolean("mentionnable") || false;
    const hoist = interaction.options.getBoolean("affichage") || false;

    try {
      const role = await interaction.guild.roles.create({
        name,
        color,
        mentionable,
        hoist,
        permissions: [], // 🔒 aucune permission
        reason: `Créé par ${interaction.user.tag} via /role-create`,
      });

      await interaction.reply(`✅ Rôle **${role.name}** créé sans permissions${hoist ? " (affiché séparément)" : ""}.`);
    } catch (err) {
      console.error(err);
      await interaction.reply("❌ Une erreur est survenue lors de la création du rôle.");
    }
  }
};
