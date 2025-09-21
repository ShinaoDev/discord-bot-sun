require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

if (!TOKEN || !CLIENT_ID) {
  console.error('❌ TOKEN ou CLIENT_ID manquant dans .env');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(TOKEN);

const commands = [];
const commandFiles = fs.readdirSync(path.join(__dirname, 'commands')).filter(file => file.endsWith('.js'));

// Pour stocker quels fichiers contiennent quel nom
const nameToFiles = {};

for (const file of commandFiles) {
  try {
    const command = require(`./commands/${file}`);
    if (command.data && typeof command.data.toJSON === 'function') {
      const json = command.data.toJSON();
      commands.push(json);

      // On note dans quel fichier le nom est défini
      if (!nameToFiles[json.name]) nameToFiles[json.name] = [];
      nameToFiles[json.name].push(file);

    } else {
      console.warn(`⚠️ Ignoré : '${file}' (pas de .data ou .toJSON)`);
    }
  } catch (err) {
    console.error(`❌ Erreur chargement '${file}' :`, err);
  }
}

// 🔍 Vérification des doublons avec fichiers associés
const duplicates = Object.entries(nameToFiles)
  .filter(([name, files]) => files.length > 1);

if (duplicates.length > 0) {
  console.error("❌ Doublons détectés :");
  duplicates.forEach(([name, files]) => {
    console.error(`  - Nom '${name}' utilisé dans : ${files.join(', ')}`);
  });
  process.exit(1);
}

(async () => {
  try {
    console.log(`📦 ${commands.length} commandes à déployer...`);

    // Déploiement global
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log('✅ Commandes globales déployées !');
  } catch (err) {
    console.error('❌ Erreur déploiement :', err.message || err);
  } finally {
    process.exit(0);
  }
})();