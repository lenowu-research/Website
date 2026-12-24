# Shaocheng (Leno) Wu: personal website

A static site for GitHub Pages. There is nothing to install or build.

## Change the site

1. Open the site and choose **Edit this site** at the bottom, or go to `edit.html`.
2. Edit the profile, or add, reorder, hide and delete sections. The preview updates as you type.
3. Press **Publish**. The first time, the page explains how to create a GitHub access token.

Drafts stay in your browser until you publish. Publishing makes one commit, and the public page follows in a minute or two.

## Files

| File | What it is |
| --- | --- |
| `content.js` | All text on the site. The edit page writes this file. |
| `index.html`, `css/site.css`, `js/site.js` | The public page |
| `edit.html`, `css/edit.css`, `js/edit.js` | The edit page |
| `assets/` | CV, photos and font. New uploads go to `assets/uploads/`. |

If the repository is renamed, change `REPO` at the top of `js/edit.js`.

## Turn on GitHub Pages

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
