# kaptcha-me

> Bot detection for humans

Does that tiny corner of a motorcycle count? By the third grid of crosswalks,
I'd rather just be a bot.

**kaptcha-me** turns the image CAPTCHA into a race. A handful of photos of me
zip across the screen. **Which me is the right me?**

![kaptcha-me](public/recaptcha-katpchame.webp)

The name plays on **"capture me"** and **"CAPTCHA."**

## Why I built it

When I was the developer experience PM at Ping Identity, I wanted to learn
a new low-code identity tool the way a developer would, by building something
with it. Meanwhile, I kept getting stuck picking buses out of tiny squares.

That gave me a project. Could I make a CAPTCHA people would actually want
to play? And if I put a few impostors in the race, would people consistently
pick the same version of me?

That second question is the experiment. Each round has an answer the server
expects. Whether people agree on that answer is something I want to measure.

## How it works

1. Choose a difficulty level and a theme. Try Racing, Seeing Double,
   Ahhhhhh, Bitwarden, or Anthroid.
2. Start a challenge. The app draws from slightly altered versions of my photos
   and shuffles the starting positions.
3. Watch the race. Speeds are shuffled too, so picking the fastest racer
   won't give you an edge.
4. Click the right me. The server checks the code attached to your selection
   against the answer for that round.

## Roadmap

- Give players finer control over racer speed and support custom themes.
- Reduce the wait for images before the countdown starts.
- Measure how often players solve a challenge.
- Provide an API so developers can embed a challenge in their own apps.

## Security precautions

- The server generates a fresh 64-byte cryptographically random code for each
  option. A photo can appear again with a different code.
- The browser receives all the option codes. The challenge generator runs in a
  server-only module, and the start action returns the options without marking
  the correct one. The server stores a session-bound keyed hash of the correct
  code in Redis. An HTTP-only cookie ties the submission to the challenge session.
- Each challenge expires after five minutes. Verification consumes the
  challenge record atomically, so only one answer can be checked per round.
  Challenge creation and verification are rate-limited.

A pass means the player picked the expected photo. Randomization and one-time
codes help prevent replay, but a lucky guess can also pass. Treat kaptcha-me as an experimental CAPTCHA.

## Built with

- [Next.js](https://nextjs.org/) and React
- [Material UI](https://mui.com/)
- [Motion](https://motion.dev/)
- [Upstash Redis](https://upstash.com/)
- TypeScript

## Running locally

### Prerequisites

- Node.js
- [pnpm](https://pnpm.io/)
- An Upstash Redis database

Install the dependencies:

```bash
pnpm install
```

Create a `.env.local` file:

```dotenv
KAPTCHA_ME_DB_KV_REST_API_URL="your-upstash-rest-url"
KAPTCHA_ME_DB_KV_REST_API_TOKEN="your-upstash-rest-token"
CHALLENGE_SECRET="a-random-secret-with-at-least-32-characters"
```

`CHALLENGE_SECRET` must be at least 32 characters. Generate 32 random bytes
encoded as 44 Base64 characters, including padding:

```bash
openssl rand -base64 32
```

Start the development server:

```bash
pnpm dev
```

Then open [http://127.0.0.1:3000](http://127.0.0.1:3000).

### Image loading diagnostics

The countdown waits for the track and every racer image. If an image fails or
loading takes more than 15 seconds, you can retry or start a new challenge.

To view the last 50 attempts on the current browser and site origin, run this
in the browser developer console:

```js
console.table(
  JSON.parse(localStorage.getItem("kaptcha:image-load-timings") ?? "[]"),
);
```

Each entry includes the outcome, total wait, and average, minimum, and maximum
time for images that finished loading, in milliseconds. Failed and timed-out
attempts also report how many images loaded. These timings stay in the browser.

## Scripts

| Command               | Description                             |
| --------------------- | --------------------------------------- |
| `pnpm dev`            | Start the local development server      |
| `pnpm build`          | Create a production build               |
| `pnpm start`          | Run the production build                |
| `pnpm prettier`       | Format the project                      |
| `pnpm prettier:check` | Check formatting without changing files |

## Deployment

The project is ready to deploy on Vercel. Configure the three environment
variables listed above in the deployment environment, then build with
`pnpm build`.

## Portfolio demo

The standalone racing round in `public/kaptcha-demo` is served at `/demo`.
It uses three sprites from the racing theme and checks the choice locally.
It issues no verification proof and needs no third-party cookies. Only the
portfolio origins can frame this route in production. The other routes
retain their framing restrictions.
