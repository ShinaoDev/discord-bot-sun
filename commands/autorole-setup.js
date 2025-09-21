const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const ReactionRole = require("../models/ReactionRoles");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("autorole-setup")
    .setDescription("Créer un message auto-rôle stylé")
    // Options obligatoires en premier
    .addChannelOption(opt => opt.setName("channel").setDescription("Salon où le message sera envoyé").setRequired(true))
    .addStringOption(opt => opt.setName("title").setDescription("Titre de l'embed").setRequired(true))
    .addStringOption(opt => opt.setName("description").setDescription("Description de l'embed").setRequired(true))
    .addRoleOption(opt => opt.setName("role1").setDescription("Rôle 1").setRequired(true))
    .addStringOption(opt => opt.setName("emoji1").setDescription("Emoji 1").setRequired(true))
    // Options facultatives ensuite
    .addStringOption(opt => opt.setName("color").setDescription("Couleur de l'embed (#FF4500)").setRequired(false))
    .addRoleOption(opt => opt.setName("role2").setDescription("Rôle 2").setRequired(false))
    .addStringOption(opt => opt.setName("emoji2").setDescription("Emoji 2").setRequired(false))
    .addRoleOption(opt => opt.setName("role3").setDescription("Rôle 3").setRequired(false))
    .addStringOption(opt => opt.setName("emoji3").setDescription("Emoji 3").setRequired(false))
    .addRoleOption(opt => opt.setName("role4").setDescription("Rôle 4").setRequired(false))
    .addStringOption(opt => opt.setName("emoji4").setDescription("Emoji 4").setRequired(false))
    .addRoleOption(opt => opt.setName("role5").setDescription("Rôle 5").setRequired(false))
    .addStringOption(opt => opt.setName("emoji5").setDescription("Emoji 5").setRequired(false))
    .addRoleOption(opt => opt.setName("role6").setDescription("Rôle 6").setRequired(false))
    .addStringOption(opt => opt.setName("emoji6").setDescription("Emoji 6").setRequired(false))
    .addRoleOption(opt => opt.setName("role7").setDescription("Rôle 7").setRequired(false))
    .addStringOption(opt => opt.setName("emoji7").setDescription("Emoji 7").setRequired(false))
    .addRoleOption(opt => opt.setName("role8").setDescription("Rôle 8").setRequired(false))
    .addStringOption(opt => opt.setName("emoji8").setDescription("Emoji 8").setRequired(false))
    .addRoleOption(opt => opt.setName("role9").setDescription("Rôle 9").setRequired(false))
    .addStringOption(opt => opt.setName("emoji9").setDescription("Emoji 9").setRequired(false))
    .addRoleOption(opt => opt.setName("role10").setDescription("Rôle 10").setRequired(false))
    .addStringOption(opt => opt.setName("emoji10").setDescription("Emoji 10").setRequired(false)),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction) {
    // 🔐 Vérification manuelle des permissions
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({
        content: "🚫 Tu n’as pas la permission pour utiliser cette commande.",
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.options.getChannel("channel");
    const title = interaction.options.getString("title");
    const description = interaction.options.getString("description");
    const color = interaction.options.getString("color") || "#5865F2";

    const roles = [];
    for (let i = 1; i <= 10; i++) {
      const role = interaction.options.getRole(`role${i}`);
      const emoji = interaction.options.getString(`emoji${i}`);
      if (role && emoji) roles.push({ roleId: role.id, emoji });
    }

    if (!roles.length) {
      return interaction.editReply({ content: "❌ Tu dois définir au moins un rôle et un emoji." });
    }

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(description)
      .setColor(color)
      .setFooter({ text: `Auto-rôle par réaction`, iconURL: interaction.guild.iconURL() })
      .setTimestamp();

    const msg = await channel.send({ embeds: [embed] });

    await Promise.all(roles.map(r => msg.react(r.emoji).catch(() => {})));

    await new ReactionRole({
      guildId: interaction.guild.id,
      channelId: channel.id,
      messageId: msg.id,
      roles
    }).save();

    await interaction.editReply({ content: "✅ Auto-rôle stylé configuré avec succès !" });
  }
};
