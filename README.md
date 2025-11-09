# Real-Time Multiplayer Quiz Game Platform

A modern, real-time multiplayer quiz game built with Next.js 14, Supabase, and Framer Motion. Challenge your friends in exciting quiz battles with live synchronization!

> **🔄 Migration Notice**: This project has been migrated from Appwrite to Supabase. See [SUPABASE_MIGRATION_GUIDE.md](./SUPABASE_MIGRATION_GUIDE.md) for complete setup instructions.

## Features

- **Real-Time Multiplayer**: Powered by Supabase Realtime for instant synchronization
- **Room System**: Create public/private rooms with unique codes
- **Live Gameplay**: Synchronized questions, timers, and scoring across all players
- **Beautiful Animations**: Smooth transitions with Framer Motion
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Guest & Authenticated Play**: Play as guest or create an account
- **Global Leaderboard**: Track top players and achievements
- **Docker Ready**: Production-ready containerization

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: Shadcn UI, Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **Database**: PostgreSQL (managed by Supabase)
- **Real-Time**: Supabase Realtime (WebSockets)
- **Deployment**: Docker, Docker Compose

## Prerequisites

- Node.js 20+
- npm or yarn
- Supabase account (free tier available)

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd quiz-game-platform
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

**For detailed setup instructions, see [SUPABASE_MIGRATION_GUIDE.md](./SUPABASE_MIGRATION_GUIDE.md)**

Quick steps:

1. Create an account at [Supabase](https://supabase.com)
2. Create a new project
3. Go to SQL Editor and run the migration from `supabase-migration.sql`
4. Enable anonymous sign-ins in Authentication settings

The migration creates the following tables:

**rooms**: Room information and status
**questions**: Quiz questions for each room
**players**: Player data and scores
**leaderboard**: Global player rankings

All tables include Row Level Security (RLS) policies for secure access.

### 4. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these values from your Supabase project dashboard under Settings → API.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Docker Deployment

### Build and Run with Docker

```bash
# Build the image
docker build -t quiz-game .

# Run the container
docker run -p 3000:3000 --env-file .env.local quiz-game
```

### Using Docker Compose

```bash
# Start the application
docker-compose up -d

# Stop the application
docker-compose down
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── lobby/page.tsx           # Room selection
│   ├── room/[id]/page.tsx       # Game room
│   ├── leaderboard/page.tsx     # Global leaderboard
│   └── layout.tsx               # Root layout
├── components/
│   ├── auth/                    # Authentication components
│   ├── game/                    # Game components
│   ├── room/                    # Room components
│   └── ui/                      # Shadcn UI components
├── hooks/
│   ├── useAuth.ts               # Authentication hook
│   ├── useGame.ts               # Game logic hook
│   └── useRealtime.ts           # Realtime subscription hook
├── lib/
│   ├── supabase.ts              # Supabase configuration
│   └── utils.ts                 # Utility functions
└── types/
    └── index.ts                 # TypeScript types
```

## How to Play

1. **Create Account or Play as Guest**: Choose your preferred login method
2. **Create or Join Room**: Create a new room or join with a 6-character code
3. **Wait for Players**: Share the room code with friends
4. **Ready Up**: All players must ready up before the host can start
5. **Answer Questions**: Race against time to answer correctly
6. **Win**: Player with the highest score wins!

## Scoring System

- Base Points: 100 per correct answer
- Time Bonus: Up to 50 points based on speed
- Wrong Answer: 0 points

## Features in Detail

### Real-Time Synchronization

- Players joining/leaving rooms
- Question progression
- Live score updates
- Timer synchronization

### Room Management

- Public and private rooms
- 2-10 player capacity
- Multiple quiz categories
- Host controls

### Animations

- Page transitions
- Question card flips
- Timer pulse effects
- Score animations
- Confetti for winners

## Development

### Adding New Questions

Edit `src/components/room/CreateRoomDialog.tsx` and add questions to the `sampleQuestions` object.

### Customizing Themes

Edit `src/app/globals.css` to modify color schemes and themes.

### Adding New Categories

1. Update the `Category` type in `src/types/index.ts`
2. Add questions for the new category in `CreateRoomDialog.tsx`

## Troubleshooting

### Supabase Connection Issues

- Verify your project URL and anon key in `.env.local`
- Check Supabase dashboard for API errors
- Ensure RLS policies are set up correctly (run migration SQL)

### Real-Time Not Working

- Check browser console for WebSocket errors
- Verify Realtime is enabled for your tables (check migration SQL)
- Ensure `ALTER PUBLICATION` commands were executed
- Check network firewall settings

### Docker Build Fails

- Ensure Node.js 20+ is available
- Check Docker has sufficient memory allocated
- Verify all dependencies are in package.json

## Performance Optimization

- Images are optimized with Next.js Image component
- Standalone output reduces Docker image size
- Lazy loading for non-critical components
- Efficient real-time subscriptions

## Security

- Environment variables for sensitive data
- Supabase Row Level Security (RLS) policies
- PostgreSQL security features
- Input validation on all forms
- Secure authentication with Supabase Auth

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Support

For issues and questions:

- Open an issue on GitHub
- Check [Supabase documentation](https://supabase.com/docs)
- Review [Next.js documentation](https://nextjs.org/docs)
- See [SUPABASE_MIGRATION_GUIDE.md](./SUPABASE_MIGRATION_GUIDE.md) for migration help

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Backend by [Supabase](https://supabase.com/)
- UI components from [Shadcn UI](https://ui.shadcn.com/)
- Animations by [Framer Motion](https://www.framer.com/motion/)

---

Made with ❤️ for quiz enthusiasts everywhere!
