const UserXP = require('../models/UserXP');
const GuildSettings = require('../models/GuildSettings');

// 🔹 Récupérer l'XP d'un utilisateur
async function getUserXP(guildId, userId) {
  const user = await UserXP.findOne({ guildId, userId });
  return user?.xp || 0;
}

// 🔹 Ajouter de l'XP à un utilisateur
async function addXP(guildId, userId, amount) {
  const xpToAdd = Number(amount);
  if (isNaN(xpToAdd) || xpToAdd <= 0) return null;

  let user = await UserXP.findOne({ guildId, userId });

  if (!user) {
    user = new UserXP({ guildId, userId, xp: xpToAdd });
  } else {
    user.xp += xpToAdd;
  }

  user.level = getLevel(user.xp);
  await user.save();
  return user.xp;
}

// 🔹 Définir manuellement l'XP
async function setXP(guildId, userId, xp) {
  const safeXP = Math.max(0, Number(xp) || 0);
  let user = await UserXP.findOne({ guildId, userId });

  if (!user) {
    user = new UserXP({ guildId, userId, xp: safeXP });
  } else {
    user.xp = safeXP;
    user.level = getLevel(safeXP);
  }

  await user.save();
  return safeXP;
}

// 🔹 Réinitialiser l'XP
async function resetXP(guildId, userId) {
  return await setXP(guildId, userId, 0);
}

// 🔹 Calcul du niveau
function getLevel(xp) {
  return Math.floor(0.1 * Math.sqrt(xp));
}

// 🔹 Activer/désactiver le système XP
async function toggleEnabled(guildId) {
  let settings = await GuildSettings.findOne({ guildId });

  if (!settings) {
    settings = new GuildSettings({ guildId, enabled: true });
  } else {
    settings.enabled = !settings.enabled;
  }

  await settings.save();
  return settings.enabled;
}

// 🔹 Vérifier si le système XP est activé
async function isEnabled(guildId) {
  const settings = await GuildSettings.findOne({ guildId });
  return settings?.enabled || false;
}

// 🔹 Basculer un salon vocal comme AFK
async function toggleAfkChannel(guildId, channelId) {
  let settings = await GuildSettings.findOne({ guildId });

  if (!settings) {
    settings = new GuildSettings({ guildId, enabled: true, afkChannels: [] });
  }

  let added = false;

  if (settings.afkChannels.includes(channelId)) {
    settings.afkChannels = settings.afkChannels.filter(id => id !== channelId);
    added = false;
  } else {
    settings.afkChannels.push(channelId);
    added = true;
  }

  await settings.save();
  return { added };
}

// 🔹 Récupérer la liste des salons AFK
async function getAfkChannels(guildId) {
  const settings = await GuildSettings.findOne({ guildId });
  return settings?.afkChannels || [];
}

module.exports = {
  getUserXP,
  addXP,
  resetXP,
  setXP,
  getLevel,
  toggleEnabled,
  isEnabled,
  toggleAfkChannel,
  getAfkChannels
};
