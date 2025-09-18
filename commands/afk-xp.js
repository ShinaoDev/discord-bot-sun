const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField, ChannelType } = require("discord.js");
const { toggleAfkChannel } = require("../utils/xpMongo");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("afk-xp")
    .setDescription("Activer ou désactiver le blocage d’XP pour un salon vocal")
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
    .addChannelOption(option =>
      option
        .setName("salon")
        .setDescription("Salon vocal à bloquer/débloquer pour l’XP")
        .setRequired(true)
        .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
    ),

  async execute(interaction) {
    const hasPermission = interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild);
    if (!hasPermission) {
      return interaction.reply({
        content: "❌ Tu n’as pas la permission `Gérer le serveur` pour utiliser cette commande.",
        ephemeral: true,
      });
    }

    const channel = interaction.options.getChannel("salon");

    if (!channel || !(channel.type === ChannelType.GuildVoice || channel.type === ChannelType.GuildStageVoice)) {
      return interaction.reply({
        content: "⚠️ Le salon sélectionné n’est pas un salon vocal valide.",
        ephemeral: true,
      });
    }

    const { added } = toggleAfkChannel(interaction.guild.id, channel.id);

    const embed = new EmbedBuilder()
      .setColor(added ? 0xFEE75C : 0x57F287)
      .setTitle(added ? "🚫 XP désactivé dans ce salon" : "✅ XP réactivé dans ce salon")
      .setDescription(added
        ? `Les membres **ne gagneront plus d’XP** dans ${channel}.`
        : `Les membres **peuvent à nouveau gagner de l’XP** dans ${channel}.`)
      .setFooter({ text: `Salon : ${channel.name}`, iconURL: interaction.guild.iconURL() })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: false });
  }
};
