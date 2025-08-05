import { Client, GatewayIntentBits, SlashCommandBuilder, REST, Routes, EmbedBuilder } from 'discord.js';
import dotenv from 'dotenv';

dotenv.config();

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const commands = [
  new SlashCommandBuilder()
    .setName('verse')
    .setDescription('Generates a random bible verse!'),
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
  try {
    console.log('Registering slash command...');
    await rest.put(
      Routes.applicationGuildCommands(clientId, guildId),
      { body: commands },
    );
    console.log('Slash command registered.');
  } catch (error) {
    console.error(error);
  }
})();

client.once('ready', () => {
  console.log(`hello im ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'verse') {
    try {
      await interaction.deferReply();
      const response = await fetch('https://labs.bible.org/api/?passage=random&type=json');
      const data = await response.json();
      const verse = data[0];

      const reference = `${verse.bookname} ${verse.chapter}:${verse.verse}`;
      const text = verse.text;

      const embed = new EmbedBuilder()
        .setTitle(reference)
        .setDescription(text)
        .setColor(0xf1c40f)
        .setFooter({ text: 'Bible Verse' });

      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      console.error(err);
      await interaction.editReply('Failed to fetch a verse.');
    }
  }
});

client.login(token);
