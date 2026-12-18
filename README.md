# Bugaga

A browser arcade shooter built with JavaScript modules and Canvas 2D. Local play needs no npm install or build step.

## Local development

Run `npm run dev` from the project root and open [Bugaga](http://127.0.0.1:8001/). The server uses built-in Node.js modules and serves source files on localhost without a build or dependency installation. Refresh after edits. Press **Ctrl+C** to stop.

## GitHub Pages

In the GitHub repository, open **Settings → Pages** and select **GitHub Actions** as the source. Push to the default branch or run **Deploy Bugaga to GitHub Pages** from the Actions tab on that branch. The deployment job reports the live URL, normally `https://<owner>.github.io/<repository>/`.

The [workflow](.github/workflows/pages.yml) uses Node.js 24 to run `npm ci`, `npm test` and `npm run build`. Only `dist/bugaga` is published. Keep game URLs relative so the site works under a repository subpath.

To preview the same build locally, run the following in the project root and open [the preview](http://127.0.0.1:8080/bugaga/).

```powershell
npm ci
npm test
npm run build
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Project names stay in the current browser tab. Use a fictional name if the project is confidential.

## Share on the internal network

Open PowerShell in the project root. Run `ipconfig` and check the IPv4 address of your active office network adapter. Replace the example address below if yours differs.

The commands create a fresh folder under `dist` each time. Only the game page, styles, JavaScript and three icons are served. Previous copies, tests, project notes and Git files stay outside the server root.

```powershell
$lanAddress = '127.0.0.1'
$port = 8080
$site = Join-Path 'dist' ([guid]::NewGuid().ToString('N'))
& {
    $ErrorActionPreference = 'Stop'
    New-Item -ItemType Directory -Path "$site/src", "$site/assets/icons" -Force | Out-Null
    Copy-Item -LiteralPath 'index.html', 'style.css' -Destination $site
    Copy-Item -Path 'src/*.js' -Destination "$site/src"
    Copy-Item -LiteralPath 'assets/icons/Claude.png', 'assets/icons/DeepSeek.ico', 'assets/icons/GPT.webp' -Destination "$site/assets/icons"
    Write-Host "Share http://${lanAddress}:$port/"
    python -m http.server $port --bind $lanAddress --directory $site
}
```

Once Python starts, open the printed URL on your computer and share it with colleagues. The default 127.0.0.1 address works only on your computer. Replace it with your LAN address before sharing.

- Keep the computer awake and the terminal running. Press **Ctrl+C** to stop sharing.
- After editing the game, stop the server and rerun the block to publish a fresh copy. The URL stays the same while the address and port stay the same.
- If the port is busy, choose another port and share the new URL. If the page works locally but colleagues cannot connect, check with IT that the office network and Windows Firewall allow inbound TCP traffic on that port.
- Use this for temporary internal playtests. Anyone who can reach the server can access the shared files without signing in.
