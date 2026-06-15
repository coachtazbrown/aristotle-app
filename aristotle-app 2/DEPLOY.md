# DEPLOY.md

A step by step checklist to put this app on the web with Vercel.

Written so a non technical person can follow it. No coding and no command line needed.

Time to expect: about 20 to 30 minutes the first time.

---

## Before you start

You need four things.

1. A GitHub account. Free. Sign up at https://github.com
2. A Vercel account. Free. Sign up at https://vercel.com using the GitHub account.
3. The project folder. This is the unzipped `aristotle-app` folder.
4. The Anthropic API key. Ask Taz for this. It looks like `sk-ant-...`

A note on the key. The key is a password. If you would rather not share it, Taz can do Part 4 herself. The rest of the checklist does not need the key.

---

## Part 1. Put the code on GitHub

The goal here is to get the project folder onto GitHub. The easiest no command line way is to upload it in the browser.

1. Go to https://github.com/new
2. Repository name: type `aristotle-app`
3. Set it to Private.
4. Do not check any of the add a README boxes. Leave them off.
5. Click Create repository.
6. On the next page, find the link that says uploading an existing file. Click it.
7. Open the `aristotle-app` folder on your computer.
8. Select everything inside it and drag it into the browser upload area.
9. Wait for the files to finish uploading.
10. Click Commit changes.

Important. Do not upload a folder called `node_modules` or one called `.next` if you see them. The download does not include them, so you should be fine. Vercel builds those itself.

---

## Part 2. Connect Vercel to the repo

1. Go to https://vercel.com/new
2. You should see your GitHub repos. Find `aristotle-app`.
3. Click Import next to it.
4. Vercel will say the framework is Next.js. Leave that as is.
5. Leave all the build settings on their defaults. Do not change them.

Do not click Deploy yet. Do Part 3 first.

---

## Part 3. Add the secret key

This is the one step that makes the AI features work.

1. On the same import screen, find the section called Environment Variables.
2. In the Name box, type exactly this:

   ```
   ANTHROPIC_API_KEY
   ```

3. In the Value box, paste the key that starts with `sk-ant-`
4. Click Add.

Type the name exactly. No spaces. All capitals. The app looks for that exact name.

---

## Part 4. Deploy

1. Click Deploy.
2. Wait. It takes about one to two minutes.
3. When it finishes you will see a success screen and a live web address. It will look like `aristotle-app-xxxx.vercel.app`

That address is the live site. Copy it.

---

## Part 5. Test it before you call it done

1. Open the live address in a new tab.
2. You should see the landing page with two cards.
3. Click Open the system.
4. Pick any employee on the left, like the Database Reactivator.
5. Run it once. Type something in and submit.
6. If you get a real written response back, the key is wired correctly. You are done.

---

## If something looks wrong

Pick the line that matches what you see.

- The page loads but a feature says Missing ANTHROPIC_API_KEY.
  The key was not added or the name has a typo. Go to the project on vercel.com, open Settings, then Environment Variables. Fix the name so it is exactly `ANTHROPIC_API_KEY`. Then open the Deployments tab and click Redeploy.

- A feature says Signal lost or shows an error number.
  The key may be wrong or out of credit. Confirm the key with Taz and that the Anthropic account has credit.

- The deploy failed with a build error.
  Make sure every file from inside the `aristotle-app` folder got uploaded in Part 1, including the ones that start with a dot like `.gitignore`. Re upload anything missing, then redeploy.

- The site is blank or unstyled.
  Hard refresh the page. On Windows press Ctrl and F5. On Mac press Command and Shift and R.

---

## To push an update later

Whenever the code changes:

1. Go to the repo on GitHub.
2. Upload the changed files the same way as Part 1.
3. Vercel notices the change and redeploys on its own within a minute.

You do not have to touch Vercel again after the first setup.

---

## What to send back to Taz when you finish

Send her these three things.

1. The live web address.
2. A note that the test in Part 5 returned a real response.
3. The GitHub repo link.

Done.
