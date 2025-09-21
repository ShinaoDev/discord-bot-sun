const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("emoji-copy")
    .setDescription("Copie un emoji custom dans ton serveur")
    .addStringOption(opt =>
      opt.setName("emoji")
        .setDescription("Emoji à copier (custom uniquement)")
        .setRequired(true)),

  async execute(interaction) {
    if (!interaction.member.permissions.has("ManageEmojisAndStickers")) {
      return interaction.reply({ content: "❌ Tu n’as pas la permission d’ajouter des emojis.", ephemeral: true });
    }

    const input = interaction.options.getString("emoji");
    const match = input.match(/<a?:([^:]+):(\d+)>/);

    if (!match) {
      return interaction.reply("❌ Ce n’est pas un emoji custom valide.");
    }

    const [, name, id] = match;
    const animated = input.startsWith("<a:");
    const url = `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}`;

    try {
      const emoji = await interaction.guild.emojis.create({
        name,
        attachment: url,
      });

      await interaction.reply(`✅ Emoji **${emoji.name}** ajouté avec succès !`);
    } catch (err) {
      console.error(err);
      await interaction.reply("❌ Impossible d’ajouter cet emoji. Vérifie que le serveur a de la place.");
    }
  }
};
