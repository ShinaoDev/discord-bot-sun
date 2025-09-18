# Discord Bot Project

## Overview
This is a Discord bot written in Node.js with MongoDB integration for user experience (XP) tracking, moderation features, and server management. The bot includes features for:

- XP tracking and leveling system
- Voice chat XP rewards
- Moderation commands (ban, kick, mute, etc.)
- Giveaway management
- Server logging
- Welcome/goodbye messages
- Ticket system

## Recent Changes
- **2025-09-18**: Project imported from GitHub and set up for Replit environment
- Fixed module import case sensitivity issue in `events/voiceStateUpdate.js`
- Updated dependencies and fixed security vulnerabilities
- Configured workflow for Discord Bot application

## Project Architecture

### Core Structure
- **index.js**: Main bot entry point, handles client setup and event loading
- **database.js**: MongoDB connection handler
- **commands/**: Slash commands for Discord interactions
- **events/**: Event handlers for Discord events (ready, message, voice, etc.)
- **models/**: Mongoose schemas for database models
- **utils/**: Utility functions for XP management, logging, etc.
- **data/**: JSON configuration files for various bot features

### Key Dependencies
- `discord.js`: Discord API library
- `mongoose`: MongoDB object modeling
- `dotenv`: Environment variable management
- `ms`: Time parsing utility

### Database Models
- **UserXP**: Tracks user experience points and levels
- **GuildConfig**: Server-specific configuration
- **GuildLogs**: Server logging configuration
- **GuildSettings**: Server settings
- **Giveaway**: Giveaway management

## Environment Setup

### Required Environment Variables
The following environment variables need to be configured:

- `TOKEN`: Discord bot token (from Discord Developer Portal)
- `CLIENT_ID`: Discord application client ID
- `GUILD_ID`: Discord server ID (optional, for guild-specific commands)
- `MONGO_URI`: MongoDB connection string

### Configuration Steps
1. Create Discord application at https://discord.com/developers/applications
2. Create bot token and set up permissions
3. Set up MongoDB database (MongoDB Atlas recommended)
4. Configure environment variables in `.env` file

## User Preferences
- Project uses French language for command descriptions and messages
- Bot configured with streaming status for "izoxXmielle" on Twitch
- Uses embed-based logging and notifications

## Current Status
- Dependencies installed and security vulnerabilities resolved
- Workflow configured for console output
- Ready for Discord token configuration and testing

## Next Steps
1. Configure valid Discord bot token
2. Set up MongoDB database connection
3. Test bot functionality
4. Deploy slash commands to Discord