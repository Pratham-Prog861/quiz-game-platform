# Real-Time Multiplayer Quiz Game Platform

A modern, real-time multiplayer quiz game built with Next.js 14, Supabase, and Framer Motion. Challenge your friends in exciting quiz battles with live synchronization!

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

## Quick Start (5 Minutes)

1. **Clone & Install**

   ```bash
   git clone <repository-url>
   cd quiz-game-platform
   npm install
   ```

2. **Setup Supabase**

   - Create account at [supabase.com](https://supabase.com)
   - Create new project
   - Run `supabase.sql` in SQL Editor
   - Enable anonymous sign-ins in Authentication

3. **Configure**

   ```bash
   cp .env.example .env.local
   # Add your Supabase URL and anon key to .env.local
   ```

4. **Run**

   ```bash
   npm run dev
   ```

5. **Play!**
   - Open http://localhost:3000
   - Enter username and click "Play as Guest"
   - Create or join a room

## Prerequisites

- Node.js 20+
- npm or yarn
- Supabase account (free tier available)

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Pratham-Prog861/quiz-game-platform.git
cd quiz-game-platform
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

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

```bash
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

- Players joining/leaving rooms (instant updates)
- Automatic question progression (3-second countdown)
- Live score updates (immediate feedback)
- Timer synchronization across all players
- Room status changes broadcast to all players

### Room Management

- Public and private rooms
- 2-10 player capacity
- Multiple quiz categories (General, Science, History, Sports, Entertainment)
- Host controls (start game, manage players)
- Unique 6-character room codes
- Auto-join feature for direct room links

### Scoring & Gameplay

- Base 100 points per correct answer
- Time bonus up to 50 points (faster = more points)
- Instant score calculation and display
- Answer feedback (correct/wrong with toast notifications)
- Automatic game end when all questions answered
- Winner announcement with confetti effect

### Animations

- Page transitions with Framer Motion
- Question card flip animations
- Timer pulse effects (urgent when < 5 seconds)
- Score animations and updates
- Confetti celebration for winners
- Smooth countdown between questions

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
- **403 Forbidden errors**: Enable anonymous sign-ins in Supabase Authentication settings

### Real-Time Not Working

- Check browser console for WebSocket errors
- Verify Realtime is enabled for your tables (check supabase SQL)
- Ensure `ALTER PUBLICATION` commands were executed
- Check Supabase Dashboard → Database → Replication to ensure tables are enabled

### Players Not Showing Up

- Make sure you ran the complete `supabase.sql` script
- Check that RLS policies allow anonymous users (run `fix-rls-policies.sql` if needed)
- Verify realtime is working with the test page
- Check browser console for "Realtime subscription status" logs

### Ready Button Not Working

- Ensure you properly joined the room (don't just navigate to the URL)
- Check that your player record exists in the database
- Run `fix-rls-policies.sql` if you see permission errors

### Questions Not Progressing

- Only the host can trigger question progression
- All players must answer before moving to next question
- Check console for "Moving to next question" logs
- Verify the host has proper permissions

### Score Not Updating

- Scores update immediately when you answer
- Check console for "Submitting answer" logs with score calculation
- Verify database updates are successful
- Refresh the page if scores seem stuck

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

## Support

For issues and questions:

- Open an issue on GitHub
- Check [Supabase documentation](https://supabase.com/docs)
- Review [Next.js documentation](https://nextjs.org/docs)

## Roadmap

- [ ] Add more question categories
- [ ] Implement question difficulty levels
- [ ] Add power-ups and special abilities
- [ ] Create tournament mode
- [ ] Add voice chat support
- [ ] Mobile app version
- [ ] Custom question creation
- [ ] Team-based gameplay

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Backend by [Supabase](https://supabase.com/)
- UI components from [Shadcn UI](https://ui.shadcn.com/)
- Animations by [Framer Motion](https://www.framer.com/motion/)

## Contributors

Special thanks to all contributors who helped migrate and improve this project!

---

Made with ❤️ for quiz enthusiasts everywhere!

**Star ⭐ this repo if you found it helpful!**
