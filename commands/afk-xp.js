const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField, ChannelType } = require("discord.js");
const { toggleAfkChannel } = require("../utils/xpMongo");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("afk-xp")
    .setDescription("Active ou désactive le blocage d’XP pour un salon vocal")
    .addChannelOption(option =>
      option
        .setName("salon")
        .setDescription("Salon vocal à bloquer/débloquer pour l’XP")
        .setRequired(true)
        .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
    ),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return interaction.reply({
        content: "❌ Tu n’as pas la permission `Gérer le serveur` pour utiliser cette commande.",
        ephemeral: true,
      });
    }

    const channel = interaction.options.getChannel("salon");
    if (!channel) {
      return interaction.reply({
        content: "⚠️ Le salon sélectionné est invalide.",
        ephemeral: true,
      });
    }

    const { added } = await toggleAfkChannel(interaction.guild.id, channel.id);

    const embed = new EmbedBuilder()
      .setColor(added ? 0xFEE75C : 0x57F287)
      .setTitle(added ? "🚫 XP désactivé dans ce salon" : "✅ XP réactivé dans ce salon")
      .setDescription(
        added
          ? `Les membres **ne gagneront plus d’XP** dans ${channel}.`
          : `Les membres **peuvent à nouveau gagner de l’XP** dans ${channel}.`
      )
      .setFooter({ text: `Salon : ${channel.name}`, iconURL: interaction.guild.iconURL() })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
