# 🕌 Daily Worship Tracker — Setup Guide

This guide sets up your free public website in about 10 minutes.
You need: a computer, a browser, and an email address. No coding required.

---

## STEP 1 — Create a Free Supabase Account (your database)

1. Go to **https://supabase.com** and click **Start your project**
2. Sign up with GitHub or email (free, no credit card)
3. Click **New project**
4. Fill in:
   - **Name**: `dhikr-tracker` (or anything you like)
   - **Database Password**: choose a strong password and save it somewhere
   - **Region**: pick the closest to you (e.g. Europe for MENA users)
5. Click **Create new project** — wait about 1 minute for it to set up

---

## STEP 2 — Create the Database Table

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Paste this SQL and click **Run** (green button):

```sql
-- Create the checkins table
CREATE TABLE checkins (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id text NOT NULL,
  date date NOT NULL,
  name text NOT NULL,
  checked_at timestamptz DEFAULT now(),
  UNIQUE(task_id, date, name)
);

-- Allow anyone to read and write (public tracker)
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read checkins"
  ON checkins FOR SELECT USING (true);

CREATE POLICY "Anyone can insert checkins"
  ON checkins FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can delete their own checkin"
  ON checkins FOR DELETE USING (true);

-- Enable real-time updates
ALTER PUBLICATION supabase_realtime ADD TABLE checkins;
```

You should see "Success. No rows returned." — that means it worked ✅

---

## STEP 3 — Get Your Supabase Keys

1. In your Supabase project, click **Settings** (gear icon) → **API**
2. You need two things — copy them somewhere:
   - **Project URL** — looks like `https://abcdefgh.supabase.co`
   - **anon public key** — a long string starting with `eyJ...`

---

## STEP 4 — Upload the Code to GitHub

1. Go to **https://github.com** and sign up (free) if you don't have an account
2. Click the **+** icon → **New repository**
3. Name it `dhikr-tracker`, make it **Public**, click **Create repository**
4. On your computer, open the `dhikr-tracker` folder you received
5. Create a file called `.env.local` (copy from `.env.example`) and fill it in:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

6. Upload all the files to GitHub. The easiest way:
   - Go to your new GitHub repo page
   - Drag and drop all the files from the `dhikr-tracker` folder into the page
   - Click **Commit changes**

> ⚠️ **Important**: Do NOT upload the `.env.local` file to GitHub.
> You will add the keys directly in Vercel (next step) — this keeps them secret.

---

## STEP 5 — Deploy to Vercel (free hosting)

1. Go to **https://vercel.com** and sign up with your GitHub account
2. Click **Add New → Project**
3. Find your `dhikr-tracker` repository and click **Import**
4. Scroll down to **Environment Variables** and add these two:

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key |

5. Click **Deploy** — wait about 1 minute

---

## STEP 6 — Share with Everyone! 🎉

After deployment, Vercel gives you a free URL like:
**`https://dhikr-tracker-yourname.vercel.app`**

Share this link with your group. Everyone can:
- Open it on any phone or computer
- Enter their name (saved on their device)
- Tap ○ to check in when they complete a task
- See everyone else's check-ins update in real-time
- The tracker resets automatically every day at midnight

---

## Optional: Get a Custom Domain

If you want a nicer URL like `dhikr.yourfamily.com`:
- You can buy a domain from Namecheap (~$10/year) and connect it in Vercel for free
- Or use the free `.vercel.app` URL forever — it works perfectly

---

## Troubleshooting

**"Cannot connect to database"** → Double-check your Supabase URL and anon key in Vercel environment variables

**"Check-ins not appearing for others"** → Make sure you ran the full SQL in Step 2, especially the `supabase_realtime` line

**The site doesn't load** → In Vercel dashboard, click on your project → Deployments → check the build logs for errors

---

*May Allah accept from all of us. بارك الله فيكم*
