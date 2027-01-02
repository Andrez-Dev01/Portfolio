# Andrez De La Torre's portfolio

My personal site, with my projects, research and experience. I built it with a Next.js frontend and a small Go API.

**Live site: [andrez-delatorre.vercel.app](https://andrez-delatorre.vercel.app)**

![Andrez De La Torre, Computer Science student, open to summer 2027 internships](frontend/src/app/opengraph-image.png)

## What it does

- **Projects with honest statuses.** Each case study says what works today and what is not built yet.
- **Role filters in the address.** For example, [`/?role=backend`](https://andrez-delatorre.vercel.app/?role=backend) shows only backend projects.
- **Contact form.** The Go API checks each message and emails it to me. The page says "sent" only after the email service accepts it.
- **TaskFlow concept demo.** Choose a file in a made-up codebase, and the API works out what a change could affect. [Try it](https://andrez-delatorre.vercel.app/work/taskflow#demo).

## How it fits together

| Part | Built with | Hosted on |
|---|---|---|
| `frontend/` | Next.js, React, TypeScript, Tailwind CSS | Vercel |
| `backend/` | Go, standard library only | Render |

The site loads its projects from the API **while it is being built**, so visitors get finished pages even if the API is down. The browser calls the API only for the contact form and the demo.

## Parts of the code to look at

- [`backend/demo.go`](backend/demo.go): a breadth-first search that separates verified links from suspected ones
- [`backend/contact.go`](backend/contact.go): validation, a spam trap and email delivery
- [`backend/ratelimit.go`](backend/ratelimit.go): a limit per visitor that is safe when requests arrive together
- [`backend/projects.go`](backend/projects.go): checks the project data at startup, so a mistake never reaches the site
- [`frontend/src/components/contact-form.tsx`](frontend/src/components/contact-form.tsx): a form that is always in exactly one state

The pages work by keyboard, respect reduced-motion settings, and show their content without JavaScript.

## Run it

You need Go 1.27 or newer and Node.js. Start the API first, because the site reads its projects from it.

```bash
# Terminal 1: API at http://localhost:8080
cd backend
go run .

# Terminal 2: site at http://localhost:3000
cd frontend
npm install
npm run dev
```

The contact form needs an email service key. Without one, it shows an error instead of sending. The settings are listed in [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example).

## Check it

```bash
cd backend && go test ./...
cd frontend && npm run lint && npm run typecheck && npm run build
```

I use AI tools, including Claude Code, when I build, and I check what they give me.
