# Atelier S app

The Atelier S app for parents, coaches and the admin team. It runs from GitHub Pages and keeps its data in Firebase.

## What's in this folder

| Folder | What to do with it |
| --- | --- |
| `app/` | Upload **everything inside** to GitHub. This is the app. |
| `firebase/` | Two rule files you paste into Firebase. They decide who can see what. |
| `training/training.json` | The training programme: techniques, drills and illustrations. **Don't upload it to GitHub.** You import it once from inside the app, and only coaches and admins can open it. |

## Who sees what

- **Parents** see only their own children:
  - the route through the seven beginner levels, from Piou-Piou to 1ère Étoile, with each skill marked practising, with help or on their own, and the level check
  - photos and videos from the lessons, and the coach's notes
  - lessons, payments and weather credits
  - the piste map with the meeting points
  - gear sizes and the consent form
  - each child's **ski passport**: profile, starting assessment, the seven levels with every skill, level validations and the lesson log, ready to print or save as a PDF
  - the school page (who we are, lessons, levels, rates, safety) and the brochure to download

  Parents never see how the techniques are taught.
- **Coaches** see their own skiers and lessons. They mark each skill NI, P, H or I, record level checks, close lessons with what was practised, the progress and the next goal, upload photos and videos, open every skier's passport, read the training programme and follow their pay.
- **Admins** see and change everything: calendar and booking requests, families, skiers, coaches, payments (cash, Whish Money, OMT), expenses, coach pay and payouts, results, settings.

Until you add your Firebase settings, the app runs in **demo mode** with sample families. It has buttons to try it as a parent, a coach or the admin.

---

## 1. Put it on GitHub (10 minutes)

1. Create a free GitHub account if you don't have one. Click **New repository**, name it `atelier-s` and make it **Public**: GitHub Pages is free for public repositories.
2. Click **uploading an existing file** and drag in everything that is **inside** the `app` folder, keeping its folders (`css`, `js`, `img`, `fonts`, `demo`). Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute the app is live at `https://YOUR-USERNAME.github.io/atelier-s/`, in demo mode.

The repository is public, so anyone could read the app's files. That's fine: families, payments and photos are stored in Firebase, behind the sign-in and the rules. The training programme isn't in these files either.

## 2. Create the Firebase project (15 minutes)

1. Go to https://console.firebase.google.com and click **Create a project**. Name it `atelier-s`. You don't need Google Analytics.
2. **Sign-in:** open *Build → Authentication → Get started* and turn on **Email/Password**.
   Then open *Authentication → Settings → Authorized domains* and add `YOUR-USERNAME.github.io`.
3. **Database:** open *Build → Firestore Database → Create database*. Pick a location in Europe, the closest to Lebanon; you can't change it later. Choose **production mode**.
4. **Database rules:** in Firestore, open the **Rules** tab and replace what's there with the content of `firebase/firestore.rules`. Click **Publish**.
5. **Connect the app:** open *Project settings* (the gear icon), then *Your apps*, then the **</>** button. Register an app called "Atelier S"; you don't need Firebase Hosting.
6. Copy the values Firebase shows into `js/config.js` on GitHub. Open the file, click the pencil icon, paste, then **Commit changes**:

   ```js
   firebase: {
     apiKey: "AIza...",
     authDomain: "atelier-s.firebaseapp.com",
     projectId: "atelier-s",
     storageBucket: "atelier-s.firebasestorage.app",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abc123"
   },
   appUrl: "https://YOUR-USERNAME.github.io/atelier-s/",
   ```

   It's normal for this config to be visible: the rules protect the data, not the key.

## 3. Create the first admin (you)

1. In Firestore, open **Data** and click **Start collection**. Name it `invites`.
2. Give the first document your email address in lowercase as its **Document ID**. Add two fields:
   - `role`: `admin`
   - `name`: your name
3. Open the app, tap **Create account** and use that same email.
4. Open the verification email; check spam if you don't see it. Then tap **I've verified my email**.

## 4. Import the training programme

In the app, go to **More → Settings → Training programme → Import training.json** and choose the file from the `training` folder. Every coach can then open the **Training** tab: teach & practise, drills, illustrations and the assessment process for each level. Parents can't, because the database rules don't let them read it.

## 5. Turn on photo and video uploads

Firebase keeps files in **Storage**. Since February 2026, Storage only works on the pay-as-you-go **Blaze** plan. That plan needs a payment card, but it keeps a free allowance. For a small school that usually means $0, though large videos watched often can cost a little.

1. In Firebase, open *Build → Storage → Get started*. Upgrade to Blaze when asked.
2. Set a budget alert of a few dollars in *Usage and billing*, so nothing can surprise you.
3. In Storage, open the **Rules** tab, paste `firebase/storage.rules` and **Publish**. If Firebase asks to let the rules read the database, accept.
4. In the app, **Settings → Photos and videos** now says "Uploads are on".

You can skip this step: coaches can still add video **links** (unlisted YouTube or Google Drive) from the same button.

How uploads work:

- Photos are resized to 2,000 px before upload.
- A video can be up to 300 MB. Short clips filmed in 1080p work best.
- Each photo or video is tagged with the children in it, and only their families see it.
- A child whose parents unticked "photos" on the consent form can't be tagged.

## 6. Set up the school in the app

1. **More → Settings:** check the prices, the coach pay per half day and per full day, the admin WhatsApp number, the app link and the season dates. You can also invite your partner as a second admin here.
2. **More → Coaches:** add each coach, then tap **Invite to the app**.
3. **More → Families:** add a family, add the children as skiers with their level and coach, then tap **Invite to the app**. The app prepares the WhatsApp message with the link.

Parents and coaches open the link, tap **Create account** with the invited email and verify it. On a phone, they can add the app to the home screen from the browser's Share menu.

## How things work

- **Levels.** Seven beginner levels, from the school's own programme and ski passport: Piou-Piou, Blanchot, Sifflote, Garolou, Ourson, Flocon and 1ère Étoile.
  - Each level has four skills. After every lesson, the coach marks each one on the skier's page: NI not introduced, P practising, H with help, I independently.
  - When the key skills are done independently, the coach runs the level check and records **Validate** (the skier moves up) or **Not yet**. Validating 1ère Étoile completes the beginner journey.
  - Parents see "On their own", "With help", "Practising" or "Coming up" for each skill, the route up to 1ère Étoile and the level check.
  - The first lesson starts with an assessment: the admin records the previous experience, the observations and the starting level when adding the skier.
- **Lessons.** Parents send requests. The admin confirms them, picks the coach and the meeting point (Wardeh or Jonction), and the price fills in from Settings. On the day, the coach closes the lesson like the passport's lesson log: skills practised, progress, and one goal for the next lesson. The next instructor sees that goal first on the skier's page.
- **Money.**
  - A family's balance is the lessons done minus the payments received.
  - A lesson cancelled for weather isn't charged, so money already paid stays as credit.
  - To record a refund, choose *Refund* as the payment method.
  - Coach pay is a fixed amount per half day or full day taught.
- **Piste map.** It's the official Mzaar map, with the two meeting points pinned. To move a pin, change `x` and `y` (percent of the map's width and height) in `js/content.js`, under `"meeting"`.

## Limits of the free plan

The free allowance covers 50,000 database reads and 20,000 writes a day, and 1 GB of data. A ski school stays far below that.
