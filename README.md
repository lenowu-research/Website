# Shaocheng (Leno) Wu: personal website

A static site for GitHub Pages. There is nothing to install or build.

## Change the site

1. Go to `edit.html` on the site. Visitors see no link to it, so bookmark it.
2. Edit the profile, or add, reorder, hide and delete sections. The preview updates as you type.
3. Press **Publish** (or **Save** while the site is private). The first time, the page explains how to create a GitHub access token.

Drafts stay in your browser until you publish. Publishing makes one commit, and the public page follows in a minute or two.

## Private and public

**Make private** in the edit page swaps the public page for a short notice and takes the text, photos and CV off the public address. The content moves to the `draft` branch, where **Save** keeps updating it. **Make public** puts everything back.

This hides the website, not the repository: while the repository is public, the `draft` branch and the history can be read on GitHub.

## Files

| File | What it is |
| --- | --- |
| `content.js` | All text on the site. The edit page writes this file. |
| `index.html`, `css/site.css`, `js/site.js` | The public page |
| `edit.html`, `css/edit.css`, `js/edit.js` | The edit page |
| `assets/` | CV, photos and font. New uploads go to `assets/uploads/`. |
| `.github/workflows/sync-cv.yml` | Copies the CV from Overleaf to the site |

If the repository is renamed, change `REPO` at the top of `js/edit.js`.

## Keep the CV in step with Overleaf

Every 15 minutes a GitHub Actions job checks the Overleaf project. If it has changed, the job compiles it and replaces `assets/shaocheng-leno-wu-cv.pdf`. If the project does not compile, the site keeps the last good PDF.

1. In Overleaf, open **Account Settings** and create a Git authentication token. This needs a plan with Git integration. Tokens last one year.
2. In this repository, open **Settings > Secrets and variables > Actions** and add two repository secrets:
   - `OVERLEAF_TOKEN`: the token
   - `OVERLEAF_PROJECT_ID`: the part after `/project/` in the project's web address
3. Open **Actions > Sync CV from Overleaf** and choose **Run workflow** to sync at once.

The job runs only from the `main` branch, and does nothing while the site is private. GitHub pauses scheduled jobs after 60 days without activity in the repository; turn it back on in the **Actions** tab. A CV replaced through `edit.html` is a separate file, so the site then stops showing the Overleaf version.

## Turn on GitHub Pages

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
