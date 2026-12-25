# Arclyn Studio

Marketing site for Arclyn Studio, a full-stack and AI product studio.

**[View the live site](https://arclyn-studio-iota.vercel.app)**

![Arclyn Studio home page](docs/screenshot.jpg)

## What's in it

- Pages for services, work, industries, pricing, testimonials and a partner program
- Pricing page where visitors pick a tier and add-ons
- Contact form that validates input, escapes it and sends the enquiry by email through Resend, with an optional webhook
- GSAP scroll animation and Lenis smooth scrolling
- Generated sitemap and robots file

## Built with

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis

## Run it locally

You need Node.js 20.9 or later.

```bash
git clone https://github.com/saadrehman04/Arclyn-Studio.git
cd Arclyn-Studio
npm install
npm run dev
```

Open http://localhost:3000.

To send contact form emails, create `.env.local`:

| Variable | Purpose |
| :-- | :-- |
| `RESEND_API_KEY` | Sends enquiries through Resend |
| `RESEND_FROM_EMAIL` | Sender address (defaults to Resend's test address) |
| `INQUIRY_WEBHOOK_URL` | Optional webhook that also receives each enquiry |

## Where things live

| Path | Contents |
| :-- | :-- |
| `src/app` | Pages and the contact API route |
| `src/components` | Page sections, grouped by page |
| `src/data` | Services, projects, industries and pricing |

## Status

The partner program form is a front-end demo: it shows a confirmation but doesn't send the application yet.
