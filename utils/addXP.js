const UserXP = require("../models/UserXP");

module.exports = async function addXP(userId, guildId, amount) {
  let user = await UserXP.findOne({ userId, guildId });

  if (!user) {
    user = new UserXP({ userId, guildId, xp: 0, level: 1 });
  }

  // 🛡️ Sécurité : si level est 0 ou null, on le remet à 1
  if (!user.level || user.level < 1) {
    user.level = 1;
  }

  user.xp += amount;

  let levelUp = null;
  while (user.xp >= user.level * 500) {
    user.xp -= user.level * 500;
    user.level += 1;
    levelUp = user.level;
  }

  await user.save();
  return levelUp;
};
