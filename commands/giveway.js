const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const giveawayManager = require("../utils/giveawayManager");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("giveaway")
    .setDescription("🎁 Gère les giveaways")
    .addSubcommand(sub =>
      sub.setName("start")
        .setDescription("Démarre un nouveau giveaway")
        .addStringOption(opt =>
          opt.setName("duration")
            .setDescription("Durée (ex: 10m, 2h, 1d)")
            .setRequired(true)
        )
        .addIntegerOption(opt =>
          opt.setName("winners")
            .setDescription("Nombre de gagnants")
            .setRequired(true)
        )
        .addStringOption(opt =>
          opt.setName("prize")
            .setDescription("Récompense")
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName("reroll")
        .setDescription("Relance les gagnants d’un giveaway")
        .addStringOption(opt =>
          opt.setName("messageid")
            .setDescription("ID du message du giveaway")
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName("end")
        .setDescription("Termine un giveaway en cours")
        .addStringOption(opt =>
          opt.setName("messageid")
            .setDescription("ID du message du giveaway")
            .setRequired(true)
        )
    ),
    // ❌ PAS de .setDefaultMemberPermissions()

  async execute(interaction) {
    // 🔐 Vérifie si l'utilisateur a la permission de gérer le serveur
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return interaction.reply({
        content: "🚫 Tu n’as pas les permissions nécessaires pour utiliser cette commande.",
        ephemeral: true
      });
    }

    const sub = interaction.options.getSubcommand();

    if (sub === "start") {
      const duration = interaction.options.getString("duration");
      const winners = interaction.options.getInteger("winners");
      const prize = interaction.options.getString("prize");

      await giveawayManager.startGiveaway(interaction, duration, winners, prize);
    }

    if (sub === "reroll") {
      const messageId = interaction.options.getString("messageid").trim();
      await giveawayManager.rerollGiveaway(interaction, messageId);
    }

    if (sub === "end") {
      const messageId = interaction.options.getString("messageid").trim();
      await giveawayManager.endGiveaway(interaction, interaction.channel, messageId);
    }
  }
};
