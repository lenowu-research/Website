# Shaocheng (Leno) Wu: personal website

A static site for GitHub Pages. There is nothing to install or build.

## Change the site

1. Go to `edit.html` on the site and connect GitHub. Only an account that can write to this repository gets in. Visitors see no link to this page, so bookmark it.
2. Edit the profile, or add, reorder, hide and delete sections. The preview updates as you type.
3. Press **Publish**.

Drafts stay in your browser until you publish. Publishing makes one commit, and the public page follows in a minute or two. If the site was updated after you started a draft, publishing keeps those updates and adds yours. It asks you to choose only when the same section changed in both places.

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

The job runs only from the `main` branch. GitHub pauses scheduled jobs after 60 days without activity in the repository; turn it back on in the **Actions** tab. A CV replaced through `edit.html` is a separate file, so the site then stops showing the Overleaf version.

## Turn on GitHub Pages

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
