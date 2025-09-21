const { Events, EmbedBuilder } = require("discord.js");
const addXP = require("../utils/addXP");
const GuildConfig = require("../models/GuildConfig");
const GuildSettings = require("../models/GuildSettings");

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    if (message.author.bot || !message.guild) return;

    const guildId = message.guild.id;
    const userId = message.author.id;

    // 🎯 Liste des mots déclencheurs exacts
    const triggers = {
      "ftg": "Je vais t'attraper.",
      "tg": "Toi, tg.",
      "chocolatine": "Pain au chocolat, putain de ta race !",
      "fdp": "Je prends ta mère pour 10 balles.",
      "yo": "Yo mec.",
      "uwu": "Alors non, on ban des gens pour moins que ça.",
      "feur": "Ferme-la ! T’es insupportable à la fin !",
      "stiti": "**ROH TA GUEULE !**",
      "pardon": "Tu vois que tu peux être poli.",
      "excuse moi": "T’inquiète pas, t’es pardonné :)",
      "coubeh": "pitié arrête ça...",
      "sexy": "T'es bizzare",
      "baka": "commence pas...",
      "ntmr": "tu crois que ta mère est mieux ?",
    };

    // 🧼 Nettoyage strict du message
    const cleaned = message.content
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // accents
      .replace(/[^\w\s]/gi, "")        // ponctuation
      .trim();

    // ✅ Réponse uniquement si le message est exactement égal au mot déclencheur
    for (const [key, reply] of Object.entries(triggers)) {
      const trigger = key
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s]/gi, "")
        .trim();

      if (cleaned === trigger) {
        await message.reply(reply);
        break;
      }
    }

    // 🎯 Vérifie si l'XP est activée
    const settings = await GuildSettings.findOne({ guildId });
    if (settings && settings.enabled === false) return;

    // 🎯 Gain d'XP
    const levelUp = await addXP(userId, guildId, 10);

    if (levelUp) {
      const config = await GuildConfig.findOne({ guildId });
      const rewardChannelId = config?.rewardChannel;

      let rewardChannel = null;
      if (rewardChannelId) {
        rewardChannel = message.client.channels.cache.get(rewardChannelId)
          || await message.client.channels.fetch(rewardChannelId).catch(() => null);

        if (!rewardChannel || !rewardChannel.permissionsFor(message.client.user)?.has("SendMessages")) return;

        const embed = new EmbedBuilder()
          .setColor("Green")
          .setTitle("📈 Level Up !")
          .setDescription(`🎉 ${message.author} est passé **niveau ${levelUp}** grâce à ses messages !`)
          .setThumbnail(message.author.displayAvatarURL())
          .setFooter({ text: `Serveur : ${message.guild.name}`, iconURL: message.guild.iconURL() })
          .setTimestamp();

        rewardChannel.send({ embeds: [embed] });
      }
    }
  }
};
