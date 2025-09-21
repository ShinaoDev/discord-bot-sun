const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("emoji-delete")
    .setDescription("Supprime un emoji du serveur")
    .addStringOption(opt =>
      opt.setName("emoji")
        .setDescription("Nom ou ID de l’emoji à supprimer")
        .setRequired(true)),

  async execute(interaction) {
    if (!interaction.member.permissions.has("ManageEmojisAndStickers")) {
      return interaction.reply({ content: "❌ Tu n’as pas la permission de supprimer des emojis.", ephemeral: true });
    }

    const input = interaction.options.getString("emoji");
    const emoji = interaction.guild.emojis.cache.find(e => e.name === input || e.id === input);

    if (!emoji) {
      return interaction.reply("❌ Emoji introuvable dans ce serveur.");
    }

    try {
      await emoji.delete(`Supprimé par ${interaction.user.tag} via /emoji-delete`);
      await interaction.reply(`✅ Emoji **${emoji.name}** supprimé avec succès.`);
    } catch (err) {
      console.error(err);
      await interaction.reply("❌ Une erreur est survenue lors de la suppression.");
    }
  }
};

