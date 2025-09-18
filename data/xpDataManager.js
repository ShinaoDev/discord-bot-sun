const fs = require("fs");
const path = require("path");

const xpFile = path.join(__dirname, "xp.json");

// Initialisation sécurisée du fichier
if (!fs.existsSync(xpFile)) {
  fs.writeFileSync(xpFile, JSON.stringify({}));
}

// Lecture sécurisée
function loadXP() {
  try {
    const raw = fs.readFileSync(xpFile, "utf8");
    return JSON.parse(raw || "{}");
  } catch (err) {
    console.error("Erreur de lecture du fichier XP :", err);
    return {};
  }
}

// Écriture sécurisée
function saveXP(data) {
  try {
    fs.writeFileSync(xpFile, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Erreur d’écriture du fichier XP :", err);
  }
}

// Initialisation du serveur
function ensureGuild(data, guildId) {
  if (!data[guildId]) {
    data[guildId] = {
      users: {},
      rewards: {},
      afkChannels: [],
      enabled: false,
      rewardChannel: null
    };
  }
}

// Ajouter de l’XP
function addXP(guildId, userId, amount) {
  const data = loadXP();
  ensureGuild(data, guildId);

  if (!data[guildId].users[userId]) {
    data[guildId].users[userId] = { xp: 0 };
  }

  const xpToAdd = Number(amount);
  if (!isNaN(xpToAdd)) {
    data[guildId].users[userId].xp += xpToAdd;
    saveXP(data);
  }

  return data[guildId].users[userId].xp;
}

// Réinitialiser l’XP
function resetXP(guildId, userId) {
  const data = loadXP();
  ensureGuild(data, guildId);

  if (data[guildId].users[userId]) {
    data[guildId].users[userId].xp = 0;
    saveXP(data);
  }
}

// Récupérer l’XP
function getXP(guildId, userId) {
  const data = loadXP();
  ensureGuild(data, guildId);
  return data[guildId].users[userId]?.xp || 0;
}

// Calcul du niveau
function getLevel(xp) {
  return Math.floor(0.1 * Math.sqrt(xp));
}

module.exports = {
  loadXP,
  saveXP,
  addXP,
  resetXP,
  getXP,
  getLevel
};
