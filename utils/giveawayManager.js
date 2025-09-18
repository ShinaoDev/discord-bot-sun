const { EmbedBuilder } = require("discord.js");

// 🧠 Suivi des giveaways actifs
const activeGiveaways = new Map(); // messageId → timeout ID

function parseDuration(str) {
  const match = str.match(/^(\d+)(s|m|h|d)$/);
  if (!match) return null;
  const value = parseInt(match[1]);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * multipliers[unit];
}

async function startGiveaway(interaction, durationStr, winnerCount, prize) {
  const durationMs = parseDuration(durationStr);
  if (!durationMs) return interaction.reply({ content: "⏳ Format de durée invalide. Exemples : `10m`, `2h`, `1d`", flags: 64 });

  const endTime = Date.now() + durationMs;

  const embed = new EmbedBuilder()
    .setColor("Gold")
    .setTitle("🎉 Giveaway lancé !")
    .setDescription(`**Récompense :** ${prize}\n**Durée :** ${durationStr}\n**Gagnants :** ${winnerCount}\n\nClique sur 🎉 pour participer !`)
    .setFooter({ text: `Se termine à : ${new Date(endTime).toLocaleString("fr-FR")}`, iconURL: interaction.client.user.displayAvatarURL() })
    .setTimestamp(endTime);

  await interaction.reply({ embeds: [embed] });
  const msg = await interaction.fetchReply();
  await msg.react("🎉");

  // ⏳ Timer avec contrôle
  const timeout = setTimeout(() => {
    endGiveaway(null, msg.channel, msg.id, winnerCount, prize);
    activeGiveaways.delete(msg.id);
  }, durationMs);

  activeGiveaways.set(msg.id, timeout);
}

async function rerollGiveaway(interaction, messageId) {
  try {
    const msg = await interaction.channel.messages.fetch(messageId);
    const users = await msg.reactions.cache.get("🎉")?.users.fetch();
    const participants = users?.filter(u => !u.bot).map(u => u.id) || [];

    if (participants.length === 0) {
      return interaction.reply({ content: "😢 Aucun participant à reroll.", flags: 64 });
    }

    const winnerCount = 1;
    const winners = [];
    const pool = [...participants];
    while (winners.length < winnerCount && pool.length > 0) {
      const index = Math.floor(Math.random() * pool.length);
      winners.push(`<@${pool[index]}>`);
      pool.splice(index, 1);
    }

    const embed = new EmbedBuilder()
      .setColor("Orange")
      .setTitle("🔁 Giveaway reroll !")
      .setDescription(`**Nouveaux gagnants :**\n${winners.join("\n")}`)
      .setTimestamp();

    interaction.reply({ embeds: [embed] });
  } catch (err) {
    console.error("Erreur lors du reroll :", err);
    interaction.reply({ content: "❌ Impossible de reroll ce giveaway. Vérifie l'ID du message.", flags: 64 });
  }
}

async function endGiveaway(interaction, channel, messageId, winnerCount = 1, prize = "Giveaway") {
  try {
    // 🧹 Annule le timer si existant
    if (activeGiveaways.has(messageId)) {
      clearTimeout(activeGiveaways.get(messageId));
      activeGiveaways.delete(messageId);
    }

    const msg = await channel.messages.fetch(messageId);
    const users = await msg.reactions.cache.get("🎉")?.users.fetch();
    const participants = users?.filter(u => !u.bot).map(u => u.id) || [];

    if (participants.length === 0) {
      if (interaction?.isChatInputCommand?.()) {
        return interaction.reply({ content: "😢 Aucun participant au giveaway.", flags: 64 });
      } else {
        return channel.send("😢 Aucun participant au giveaway.");
      }
    }

    const winners = [];
    const pool = [...participants];
    while (winners.length < winnerCount && pool.length > 0) {
      const index = Math.floor(Math.random() * pool.length);
      winners.push(`<@${pool[index]}>`);
      pool.splice(index, 1);
    }

    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("🏆 Giveaway terminé")
      .setDescription(`**Récompense :** ${prize}\n**Gagnants :**\n${winners.join("\n")}`)
      .setTimestamp();

    await channel.send({ embeds: [embed] });

    if (interaction?.isChatInputCommand?.()) {
      try {
        await interaction.reply({ content: "✅ Giveaway terminé avec succès.", flags: 64 });
      } catch {
        console.warn("⚠️ Interaction déjà utilisée ou expirée.");
      }
    }
  } catch (err) {
    console.error("Erreur lors de la fin du giveaway :", err);
    if (interaction?.isChatInputCommand?.()) {
      interaction.reply({ content: "❌ Impossible de terminer ce giveaway. Vérifie l'ID du message.", flags: 64 });
    }
  }
}

module.exports = {
  startGiveaway,
  rerollGiveaway,
  endGiveaway
};
