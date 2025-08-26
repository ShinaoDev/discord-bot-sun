const fs = require("fs");
const path = require("path");

const xpFile = path.join(process.cwd(), "xp.json");

// Lire les données
function read() {
  if (!fs.existsSync(xpFile)) fs.writeFileSync(xpFile, "{}");
  return JSON.parse(fs.readFileSync(xpFile, "utf8") || "{}");
}

// Sauvegarder les données
function write(data) {
  fs.writeFileSync(xpFile, JSON.stringify(data, null, 2));
}

// S’assurer que le serveur existe
function ensureGuild(data, guildId) {
  if (!data[guildId]) data[guildId] = { enabled: false, rewardChannel: null, afkChannels: [], users: {} };
}

// Récupérer l’XP d’un membre
function getUserXP(guildId, userId) {
  const data = read();
  ensureGuild(data, guildId);
  return data[guildId].users[userId]?.xp || 0;
}

// Ajouter de l’XP
function addXP(guildId, userId, amount) {
  const data = read();
  ensureGuild(data, guildId);
  if (!data[guildId].users[userId]) data[guildId].users[userId] = { xp: 0 };
  data[guildId].users[userId].xp += Number(amount) || 0;
  write(data);
  return data[guildId].users[userId].xp;
}

// Reset XP
function resetXP(guildId, userId) {
  return setXP(guildId, userId, 0);
}

// Set XP
function setXP(guildId, userId, xp) {
  const data = read();
  ensureGuild(data, guildId);
  if (!data[guildId].users[userId]) data[guildId].users[userId] = { xp: 0 };
  data[guildId].users[userId].xp = Math.max(0, Number(xp) || 0);
  write(data);
  return data[guildId].users[userId].xp;
}

// Formule de niveau
function getLevel(xp) {
  return Math.floor(0.1 * Math.sqrt(xp));
}

// Activer/Désactiver XP
function isEnabled(guildId) {
  const data = read();
  ensureGuild(data, guildId);
  return !!data[guildId].enabled;
}

// Toggle activation
function toggleEnabled(guildId) {
  const data = read();
  ensureGuild(data, guildId);
  data[guildId].enabled = !data[guildId].enabled;
  write(data);
  return data[guildId].enabled;
}

// Toggle AFK channel
function toggleAfkChannel(guildId, channelId) {
  const data = read();
  ensureGuild(data, guildId);
  const arr = data[guildId].afkChannels;
  const i = arr.indexOf(channelId);
  let added = false;
  if (i === -1) {
    arr.push(channelId);
    added = true;
  } else {
    arr.splice(i, 1);
  }
  write(data);
  return { added, list: arr };
}

// Set salon de level-up
function setRewardChannel(guildId, channelId) {
  const data = read();
  ensureGuild(data, guildId);
  data[guildId].rewardChannel = channelId;
  write(data);
  return channelId;
}

module.exports = {
  getUserXP,
  addXP,
  resetXP,
  setXP,
  getLevel,
  isEnabled,
  toggleEnabled,
  toggleAfkChannel,
  setRewardChannel,
  read
};