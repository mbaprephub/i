# MBA Prep Hub — getting a direct URL

Your whole site is one file: `mba_prep_hub.html`. Below are two ways to reach it directly, plus the deep-links that jump to any section.

---

## Option A — Open it locally (no internet, no setup)

Double-click `mba_prep_hub.html`. It opens in your browser at an address like:

```
file:///C:/Users/you/Downloads/mba_prep_hub.html
```

Make it one-click:
- **Bookmark it** (Ctrl+D) after it opens.
- Or right-click the file → **Send to → Desktop (create shortcut)**.

Note: history is saved *per browser* on the device you use, keyed to the mobile number entered. Open it in the same browser to see your saved progress.

---

## Option B — Get a real shareable https:// link (free hosting)

### Fastest: Netlify Drop (no account needed)
1. Go to **https://app.netlify.com/drop**
2. Drag `mba_prep_hub.html` onto the page.
3. You instantly get a public link like `https://random-name.netlify.app`.
4. **Important:** rename the file to `index.html` before dragging, OR after upload open `https://your-site.netlify.app/mba_prep_hub.html`. (Renaming to `index.html` gives the cleanest URL.)
5. (Optional) Make a free account to rename the site to something like `napolean-mba-prep.netlify.app`.

### Alternative: GitHub Pages (free, permanent, needs a free GitHub account)
1. Create a new public repository, e.g. `mba-prep-hub`.
2. Upload the file and rename it to `index.html`.
3. Repo **Settings → Pages → Branch: main → Save**.
4. Your URL becomes `https://yourusername.github.io/mba-prep-hub/`.

Both are free and give you a link you can text or share.

---

## Deep-links (jump straight to a section)

Add a `#tag` to the end of the URL and the hub opens right on that screen:

| Add to URL       | Opens                          |
|------------------|--------------------------------|
| `#aptitude`      | Aptitude Portal home (default) |
| `#history`       | My History / Analytics         |
| `#gdpi`          | Weekly GD & PI round           |
| `#news`          | Market Lens — live headlines   |
| `#vault`         | Concept Vault                  |
| `#terms`         | Daily 5 marketing terms        |

Examples:
```
https://your-site.netlify.app/index.html#history
file:///C:/Users/you/Downloads/mba_prep_hub.html#news
```

The first time on a device, the site asks for **name + mobile number** (no OTP). After that it remembers you and saves all test scores and GD/PI ratings under that number, so "My History" always shows your progress. Use **Switch user** (top-right) to log in with a different number.
