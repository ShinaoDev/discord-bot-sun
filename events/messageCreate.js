const { EmbedBuilder } = require("discord.js");
const addXP = require("../utils/addXP");
const GuildConfig = require("../models/GuildConfig");

module.exports = {
  name: "messageCreate",
  async execute(message) {
    if (message.author.bot || !message.guild) return;

    const guildId = message.guild.id;
    const userId = message.author.id;

    // 🎯 Liste des déclencheurs
    const triggers = {
      ftg: "Je vais t'attraper.",
      tg: "Toi, TG.",
      chocolatine: "Pain au chocolat, putain de ta race !",
      fdp: "Je prends ta mère pour 10 balles.",
      yo: "Yo mec.",
      uwu: "Alors non, on ban des gens pour moins que ça.",
      feur: "Ferme-la ! T’es insupportable à la fin !",
      stiti: "**ROH TA GUEULE !**",
      pardon: "Tu vois que tu peux être poli.",
      "excuse moi": "T’inquiète pas, t’es pardonné :)",
      coubeh: "pitié arrête ça...",
    };

    // 🧼 Nettoyage du message
    const content = message.content
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\w\s]/gi, "");

    // ✅ Détection intelligente
    for (const [key, reply] of Object.entries(triggers)) {
      const trigger = key
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      if (content.includes(trigger)) {
        await message.reply(reply);
        break;
      }
    }

    // 🎯 XP écrit : 10 XP par message
    const levelUp = await addXP(userId, guildId, 10);

    if (levelUp) {
      console.log(`🎉 ${message.author.tag} est monté niveau ${levelUp}`);

      const config = await GuildConfig.findOne({ guildId });
      const rewardChannelId = config?.rewardChannel;

      let rewardChannel = message.client.channels.cache.get(rewardChannelId);
      if (!rewardChannel) {
        try {
          rewardChannel = await message.client.channels.fetch(rewardChannelId);
        } catch (err) {
          console.warn("⚠️ Salon introuvable ou inaccessible :", rewardChannelId);
          return;
        }
      }

      if (!rewardChannel.permissionsFor(message.client.user)?.has("SendMessages")) {
        console.warn("⚠️ Le bot n’a pas la permission d’envoyer dans :", rewardChannel.name);
        return;
      }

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
};
