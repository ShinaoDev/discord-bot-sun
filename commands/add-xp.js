const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require("discord.js");
const { addXP, getUserXP, getLevel } = require("../utils/xpMongo");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("add-xp")
    .setDescription("Ajoute de l'XP à un utilisateur")
    .addUserOption(option =>
      option.setName("utilisateur").setDescription("Utilisateur à modifier").setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName("xp").setDescription("Montant d'XP à ajouter").setRequired(true)
    ),
    // ❌ Retiré : .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)

  async execute(interaction) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return interaction.reply({
        content: "🚫 Tu n’as pas la permission de gérer l'XP.",
        ephemeral: true
      });
    }

    const guildId = interaction.guild.id;
    const target = interaction.options.getUser("utilisateur");
    const xpAmount = interaction.options.getInteger("xp");

    // ✅ Ajout d'XP
    await addXP(guildId, target.id, xpAmount);

    // ✅ Récupération des données à jour
    const xp = await getUserXP(guildId, target.id);
    const level = getLevel(xp);

    const embed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle(`✨ XP ajouté à ${target.username}`)
      .addFields(
        { name: "XP total", value: `${xp}`, inline: true },
        { name: "Niveau", value: `${level}`, inline: true }
      )
      .setThumbnail(target.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
