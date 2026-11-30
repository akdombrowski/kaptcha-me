# kaptcha-me

> A CAPTCHA where the only question is: which me is the right me?

![kaptcha-me](public/recaptcha-katpchame.webp)

**kaptcha-me** is an alternative take on the familiar visual CAPTCHA. Instead
of presenting a 3×3 grid and asking someone to identify traffic lights,
crosswalks, or motorcycles, it presents a collection of pictures of me and
asks the user to select the “right” one.

Which one is right? That’s the human riddle.

The name is a play on **“capture me”** and **“CAPTCHA.”**

## How it works

1. Choose a difficulty level.
2. Start a challenge. The app draws from a pool of slightly modified photos
   and randomizes the selection and placement for each round.
3. Watch the pictures race across the screen.
4. Pick the right me. The browser submits the code attached to your selection,
   and the server checks whether it matches the expected answer for that round.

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
codes help prevent replay, but a lucky guess or a bot that learns the visual
pattern can also pass. Treat kaptcha-me as an experimental CAPTCHA.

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
console.table(JSON.parse(localStorage.getItem("kaptcha:image-load-timings") ?? "[]"))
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
