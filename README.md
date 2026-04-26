# WriteGenius AI — Smart Writing Assistant

An intelligent writing analysis platform powered by AI that provides comprehensive feedback on grammar, plagiarism, readability, and tone.

## Features

✨ **Grammar Genius** — Real-time error detection with intelligent suggestions powered by LanguageTool

🛡️ **Plagiarism Shield** — TF-IDF + cosine similarity scoring against a reference corpus

📖 **Readability Score** — Flesch Reading Ease score to understand your content accessibility

🎭 **Tone Detection** — Instantly classify your writing as Positive, Negative, or Neutral

#️⃣ **Keyword Density** — Top recurring keywords with frequency percentages

📄 **PDF Reports** — Export beautifully formatted analysis reports with one click

## Tech Stack

- **Frontend**: React, TanStack Router, TailwindCSS, Radix UI components
- **Backend**: Supabase (PostgreSQL) for authentication and data storage
- **Build Tool**: Vite
- **Deployment**: Vercel (recommended) or Cloudflare Workers
- **Package Manager**: npm or Bun

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- npm or Bun package manager
- Supabase account (for backend services)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/ananthasangari2007/WriteGeniusAI.git
cd WriteGeniusAI
```

2. **Install dependencies**
```bash
npm install
# or with Bun
bun install
```

3. **Set up environment variables**
```bash
# Copy the example .env file
cp .env.example .env

# Fill in your Supabase credentials
VITE_SUPABASE_URL="your-supabase-url"
VITE_SUPABASE_PUBLISHABLE_KEY="your-supabase-publishable-key"
```

4. **Start the development server**
```bash
npm run dev
# or with Bun
bun run dev
```

The application will be available at `http://localhost:8080`

## Available Scripts

- `npm run dev` — Start development server with hot reload
- `npm run build` — Build for production
- `npm run build:dev` — Build in development mode
- `npm run preview` — Preview production build locally
- `npm run lint` — Run ESLint for code quality
- `npm run format` — Format code with Prettier

## Project Structure

```
smart-write-nexus/
├── src/
│   ├── components/        # Reusable React components
│   │   ├── Navbar.tsx     # Mobile-responsive navigation
│   │   └── ui/            # shadcn/ui component library
│   ├── hooks/             # Custom React hooks
│   ├── integrations/      # External integrations (Supabase)
│   ├── lib/               # Utility functions and authentication
│   │   ├── analyzer.ts    # Analysis algorithms
│   │   └── auth.tsx       # Auth logic
│   ├── routes/            # TanStack Router pages
│   ├── styles/            # Global styles and themes
│   └── router.tsx         # Router configuration
├── public/                # Static assets
├── supabase/              # Database migrations
├── vercel.json            # Vercel deployment config
├── vite.config.ts         # Vite configuration
└── package.json           # Project dependencies
```

## Deployment

### Vercel (Recommended)

1. **Push your code to GitHub**
```bash
git push origin main
```

2. **Import the repository in Vercel**
   - Go to https://vercel.com/new
   - Select your GitHub repository
   - Add environment variables:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - Click Deploy

3. **Configure custom domain** (optional)
   - In Vercel dashboard → Settings → Domains
   - Add your custom domain

### Cloudflare Workers

The project is configured with Wrangler for Cloudflare deployment:

```bash
# Install Wrangler CLI
npm install -g wrangler

# Deploy
wrangler deploy
```

## Mobile Responsiveness

The application is fully responsive with:
- Mobile-first design approach
- Hamburger menu on screens < 768px
- Adaptive font sizes and spacing
- Touch-friendly UI components
- Optimized textarea heights on mobile

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIs...
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email your-email@example.com or open an issue on GitHub.

## Acknowledgments

- [LanguageTool](https://languagetool.org/) for grammar checking
- [Supabase](https://supabase.com/) for backend services
- [Radix UI](https://www.radix-ui.com/) for component primitives
- [TailwindCSS](https://tailwindcss.com/) for styling
- [TanStack Router](https://tanstack.com/router/) for routing
