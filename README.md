# Ram Varma — 3D Portfolio

My two portfolio sites in one: an interactive 3D site with **Ram** (a realistic rigged figure) and **Orbit**, my robot sidekick.

- `index.html`, `styles.css`, `app.js`: page content and UI. All the reels, designs, YouTube and Instagram data sits at the top of `app.js`.
- `scene.js`: the three.js scene (characters, poses, flying work frames, mouse tracking, click reactions).
- `assets/model/ram_human.glb`: the figure, adapted from Microsoft Rocketbox Male_Adult_17 (MIT licence, see `LICENSE-ram_human.txt`), hoodie recoloured. `ram_avatar.glb` is the older cartoon version.
- `assets/model/orbit.glb`: Orbit, exported from Blender (animations: Hello, Idle, Jump and Dance).
- `fonts/`: Anton and Anek Telugu, both under the Open Font License.
- `vendor/three`: three.js r170, kept locally so the site needs no outside CDN.

## Publish on GitHub Pages
1. Create a repo, for example `ramv3236.github.io` (then the site lives at https://ramv3236.github.io/) or any other name.
2. Upload everything in this folder to the repo, either by dragging it into GitHub's "Add file → Upload files" page or with:
   ```
   git init && git add . && git commit -m "3D portfolio"
   git branch -M main && git remote add origin https://github.com/ramv3236/<repo>.git && git push -u origin main
   ```
3. In the repo, open Settings → Pages → Source: "Deploy from a branch", choose `main` / root, then Save.

## Preview locally
Run `python3 -m http.server` in this folder and open http://localhost:8000. Opening the file directly won't work, because the 3D models have to be loaded from a server.
