const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("embed")
    .setDescription("Crée un embed stylé avec texte, image, couleur et plus")
    .addStringOption(option =>
      option.setName("texte").setDescription("Texte principal").setRequired(true)
    )
    .addStringOption(option =>
      option.setName("titre").setDescription("Titre de l'embed").setRequired(false)
    )
    .addStringOption(option =>
      option.setName("image").setDescription("URL d'une image").setRequired(false)
    )
    .addStringOption(option =>
      option.setName("couleur").setDescription("Couleur hexadécimale (#FF0000)").setRequired(false)
    )
    .addStringOption(option =>
      option.setName("miniature").setDescription("URL d'une miniature").setRequired(false)
    )
    .addStringOption(option =>
      option.setName("footer").setDescription("Texte du pied de page").setRequired(false)
    ),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return interaction.reply({
        content: "🚫 Tu n’as pas la permission de gérer les messages.",
        ephemeral: true
      });
    }

    const titre = interaction.options.getString("titre");
    const texte = interaction.options.getString("texte");
    const image = interaction.options.getString("image");
    const couleur = interaction.options.getString("couleur") || "#3498DB";
    const miniature = interaction.options.getString("miniature");
    const footer = interaction.options.getString("footer");

    const embed = new EmbedBuilder()
      .setColor(couleur)
      .setDescription(texte)
      .setTimestamp();

    if (titre) embed.setTitle(titre);
    if (image) embed.setImage(image);
    if (miniature) embed.setThumbnail(miniature);
    if (footer) embed.setFooter({ text: footer });

    await interaction.reply({ content: "✅ Embed envoyé !", ephemeral: true });
    await interaction.channel.send({ embeds: [embed] });
  }
};
