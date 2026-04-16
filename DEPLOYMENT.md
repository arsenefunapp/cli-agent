# Deploying Arsene — No Terminal Required

This guide gets your site live on the internet in ~10 minutes. You'll:

1. Upload the project to GitHub through the web browser (no `git` commands)
2. Connect that GitHub repo to Vercel
3. Vercel auto-deploys every time you change code

---

## Before you start

Create free accounts if you don't have them:

- **GitHub** → [github.com/signup](https://github.com/signup)
- **Vercel** → [vercel.com/signup](https://vercel.com/signup) *(sign up using your GitHub account — this auto-links them)*

Unzip `arsene.zip` somewhere you can find it (Desktop is fine). You should see a folder called `arsene` containing `package.json`, `src/`, `public/`, etc.

---

## Part 1 — Create the GitHub repository

**Step 1.** Go to [github.com/new](https://github.com/new).

**Step 2.** Fill in:
- **Repository name:** `arsene`
- **Description** (optional): *The agent you trust. Unseen by everyone else.*
- **Public** (selected by default — leave it)
- **Do NOT tick** "Add a README", "Add .gitignore", or "Choose a license"  *(the zip already contains those — ticking them will cause conflicts)*

**Step 3.** Click the green **Create repository** button.

You'll land on an empty repo page showing quick-start instructions. Ignore them.

---

## Part 2 — Upload the project files

**Step 4.** On the empty repo page, find the link that says **"uploading an existing file"** (it's in the first section, under the repo name). Click it.

> If you don't see it: go to `https://github.com/YOUR_USERNAME/arsene/upload/main` directly.

**Step 5.** You'll see a drag-and-drop area. Open the unzipped `arsene` folder on your computer.

**Important:** Do **not** drag the folder itself. Open it, select **all the contents inside** (`Ctrl+A` on Windows or `Cmd+A` on Mac), and drag those into the browser.

> You need to upload the **contents** of the folder, not the folder. GitHub should end up seeing `package.json`, `README.md`, `src/`, `public/`, etc. at the top level — not a single `arsene/` folder wrapping everything.

**Step 6.** Wait for the green progress bars to finish. All files uploaded successfully when every row shows a green checkmark.

**Step 7.** Scroll to the bottom. In the **"Commit changes"** box:
- Leave the default commit message or type *"initial commit"*
- Leave **"Commit directly to the `main` branch"** selected
- Click the green **Commit changes** button

Wait 5–10 seconds. The page will refresh showing your repo populated with files. Done with GitHub.

---

## Part 3 — Deploy to Vercel

**Step 8.** Go to [vercel.com/new](https://vercel.com/new).

**Step 9.** You'll see a list of your GitHub repositories under **"Import Git Repository"**.

> If you don't see `arsene` in the list, click **"Adjust GitHub App Permissions"** and grant Vercel access to the `arsene` repo. Return to the new-project page.

**Step 10.** Click **Import** next to `arsene`.

**Step 11.** Vercel's configuration screen appears. It auto-detects Next.js. Leave every setting as-is:
- Framework Preset: **Next.js** (already filled)
- Root Directory: `./` (already filled)
- Build, Output, Install commands: all default

**Step 12.** Click the big **Deploy** button.

Vercel will now install dependencies and build the site. This takes 60–120 seconds. You'll see a live log. When it finishes, you'll see a confetti animation and a screenshot of your live site.

**Step 13.** Click **Continue to Dashboard**. Your site is live at a URL like:

```
https://arsene-abc123.vercel.app
```

Click it and confirm everything looks right. That's your deployed app.

---

## Part 4 — Optional: connect a custom domain

If you own `arsene.fun` or similar:

1. In the Vercel dashboard, open your project → **Settings** → **Domains**
2. Type your domain and click **Add**
3. Vercel shows you DNS records to add (either an `A` record or a `CNAME`)
4. Log in to wherever you bought your domain (Namecheap, GoDaddy, Porkbun, etc.)
5. Paste the records into their DNS settings and save
6. Back in Vercel, it'll auto-detect within a few minutes and issue an SSL certificate

---

## Making future changes without the terminal

Every time you want to update the site:

1. Open your repo on GitHub: `github.com/YOUR_USERNAME/arsene`
2. Click any file to view it, then click the **pencil icon** (edit) on the top-right of the file view
3. Make edits directly in the browser
4. Scroll down, write a short commit message, click **Commit changes**
5. Vercel detects the change and automatically redeploys in ~60 seconds

To upload new files or replace existing ones, use the **Add file** button → **Upload files** on the repo's main page.

---

## Troubleshooting

**"Vercel deployment failed during build"**
Open the failed deployment → click the **Build Logs** tab. The error is usually in the last 20 lines. Most common causes:
- A file didn't upload (check that `package.json` and `tailwind.config.ts` are at the top level of the repo)
- You accidentally uploaded the `arsene` folder instead of its contents (you'll see a double-nested `arsene/arsene/...` path). Fix: delete the repo and redo Part 2 carefully.

**"The site loads but the wallet button doesn't appear"**
Hard-refresh the browser (`Ctrl+Shift+R` / `Cmd+Shift+R`). Solana wallet adapter is client-side and needs JavaScript to load.

**"I see the Next.js welcome page instead of Arsene"**
You uploaded to the wrong repo or Vercel is deploying from the wrong branch. In Vercel → Settings → Git, confirm the Production Branch is `main`.

**"I want to use Phantom / Solflare on mobile"**
Open your deployed URL inside the Phantom or Solflare in-app browser. On desktop, click Connect Wallet → choose your wallet from the modal.

---

## What you just shipped

A production Next.js app with:

- A noir/gradient Arsene landing page that responds to cursor movement
- A working Solana wallet connection (Phantom + Solflare, mainnet)
- Deep links to [x.com/arsenefun](https://x.com/arsenefun), [github.com/arsenefun](https://github.com/arsenefun), and [gmgn.ai](https://gmgn.ai)
- Fully responsive layout — desktop, tablet, mobile
- Favicon, Open Graph tags, Twitter card all pointing to your logo
- A free `*.vercel.app` URL you can share immediately

Next step after deployment: update the three social URLs if they change, connect a custom domain, and start wiring real contract interactions into the wallet button once your programs ship to devnet.
