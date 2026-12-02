# Deployment

> Hosting model: **GitHub Pages** with a **custom subdomain** on Cloudflare DNS.
> The live site is `https://goodbar.codedematrixtech.com/`.

## TL;DR

```bash
git push origin main        # triggers .github/workflows/deploy.yml
```

GitHub Actions validates the build, uploads `_site/`, and publishes it. DNS is a
single `CNAME` record. No server, no container, no build command.

---

## 1. Prerequisites

| Requirement | Detail |
|-------------|--------|
| GitHub repo | `walcott25/goodbar`, public |
| Pages source | **Settings → Pages → Source: GitHub Actions** |
| Custom domain | `goodbar.codedematrixtech.com` |
| DNS provider | Cloudflare (`mustafa` / `michelle` nameservers) |
| TLS | GitHub-issued certificate + Cloudflare Universal SSL |

The apex domain `codedematrixtech.com` points at a separate Next.js deployment
(`159.195.226.251`). **Do not modify apex or `www` records** — this project only
adds a `goodbar` subdomain.

---

## 2. First deploy

1. Push the repository to `main`.
2. Open **Actions → Deploy to GitHub Pages** and confirm both jobs are green.
3. Open **Settings → Pages**:
   - **Source:** GitHub Actions
   - **Custom domain:** `goodbar.codedematrixtech.com`
   - Enable **Enforce HTTPS** once the certificate is issued (usually minutes,
     occasionally up to an hour).
4. GitHub commits/expects a `CNAME` file at the site root. This repo already
   contains one and the deploy workflow copies it into `_site/`, so the custom
   domain is not reset on subsequent deploys.

The workflow publishes exactly:

```text
_site/
├── index.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── CNAME
├── .nojekyll
└── assets/
```

`.nojekyll` is required so GitHub Pages does not run Jekyll and does not ignore
paths beginning with an underscore.

---

## 3. DNS

Add this record in the Cloudflare dashboard for `codedematrixtech.com`:

| Type | Name | Content | TTL | Proxy status |
|------|------|---------|-----|--------------|
| `CNAME` | `goodbar` | `walcott25.github.io` | Auto | **DNS only** (grey cloud) to start |

### Why DNS-only first

- GitHub must be able to issue and validate its TLS certificate for the custom
  domain. An orange-cloud proxy can interfere with the HTTP-01 challenge.
- Once **Enforce HTTPS** is active and the certificate is issued, you may switch
  the record to **Proxied** (orange cloud) if you want Cloudflare's WAF, caching,
  and analytics.

### If you enable the Cloudflare proxy

1. Set **SSL/TLS → Overview → Full (strict)**. Flexible will cause a redirect loop.
2. Keep **Always Use HTTPS** on.
3. Do **not** enable "Under Attack" mode for normal operation.
4. GitHub Pages already serves HTTP→HTTPS redirects; Cloudflare should pass them
   through rather than double-redirect.

### Verify DNS

```bash
nslookup goodbar.codedematrixtech.com
# or
dig goodbar.codedematrixtech.com CNAME +short
```

Expected (DNS-only): `walcott25.github.io.`

Propagation is usually under 5 minutes on Cloudflare.

---

## 4. Post-deploy verification

Run through this list after the first deploy and after any DNS/hosting change:

- [ ] `https://goodbar.codedematrixtech.com/` returns `200` over HTTPS.
- [ ] `http://` redirects to `https://`.
- [ ] `https://goodbar.codedematrixtech.com/robots.txt` returns the file, not HTML.
- [ ] `https://goodbar.codedematrixtech.com/sitemap.xml` returns valid XML.
- [ ] `https://goodbar.codedematrixtech.com/assets/og-image.png` returns `200`
      with `image/png`.
- [ ] A deliberately wrong path renders the branded `404.html`.
- [ ] Canonical, `og:url`, and `og:image` all use the custom domain.
- [ ] Cart persists across a reload; quiz and checkout dialogs open and close.
- [ ] Lighthouse mobile run has no accessibility regressions.

Quick checks:

```bash
curl -sI https://goodbar.codedematrixtech.com/ | head -20
curl -s https://goodbar.codedematrixtech.com/robots.txt
curl -s https://goodbar.codedematrixtech.com/sitemap.xml
```

Social preview check: paste the URL into the
[Open Graph debugger](https://developers.facebook.com/tools/debug/) or the
[Twitter Card validator](https://cards-dev.twitter.com/validator) and force a
re-scrape.

---

## 5. Custom headers

GitHub Pages does not allow custom response headers. The static defaults are:

| Header | Value |
|--------|-------|
| `Strict-Transport-Security` | Set by GitHub Pages when HTTPS is enforced |
| `X-Content-Type-Options` | `nosniff` |
| `Content-Type` | Correct per extension |
| `Cache-Control` | `max-age=600` for HTML and assets |

If you need a stricter policy, terminate at Cloudflare and add a **Transform
Rule → Modify Response Header**:

```text
Content-Security-Policy: default-src 'self';
  script-src 'self' 'unsafe-inline';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src https://fonts.gstatic.com;
  img-src 'self' data: https://images.unsplash.com;
  connect-src 'self';
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self'
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

`'unsafe-inline'` is required for both `style-src` and `script-src` because the
single-file architecture inlines the design system and the interaction layer.
That is a deliberate trade-off, not an oversight: the page loads no third-party
JavaScript, so the injection surface is limited to markup the site already
controls.

To remove `'unsafe-inline'` from `script-src`, extract the inline scripts to
`assets/app.js`, reference it with `<script src="assets/app.js" defer>`, and drop
the directive. This is the recommended next hardening step if the project grows
a CMS or accepts user-generated content.

Alternative: host on **Cloudflare Pages** or **Netlify**, both of which support a
`_headers` file. The repository root is already the deployable artifact.

---

## 6. Caching and cache busting

- HTML is served with a short TTL (600 s), so content changes appear quickly.
- Assets under `assets/` are not fingerprinted. When replacing an icon or the OG
  image, either keep the same filename (and accept up to 10 minutes of stale
  cache) or bump the filename and update references.
- Cloudflare-proxied deployments can add a Cache Rule to edge-cache `assets/*`
  for a day while leaving HTML on "Standard".

---

## 7. Rollback

### Fast rollback (recommended)

**Actions → Deploy to GitHub Pages →** pick the last known-good run **→ Re-run
all jobs**. This republishes that commit's artifact without touching `main`.

### Git rollback

```bash
git revert <bad-commit>
git push origin main
```

The deploy workflow runs again and publishes the reverted state. Avoid
`git push --force` on `main`; it obscures the history reviewers rely on.

### DNS rollback

If the custom domain misbehaves, delete the `goodbar` CNAME and the site remains
reachable at `https://walcott25.github.io/goodbar/`. No code change required.

---

## 8. Alternative hosts

The repo root is the artifact. No build command is needed anywhere.

### Cloudflare Pages

| Setting | Value |
|---------|-------|
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `/` |
| Custom domain | `goodbar.codedematrixtech.com` (automatic CNAME) |

### Netlify

| Setting | Value |
|---------|-------|
| Build command | *(empty)* |
| Publish directory | `.` |

Add `_headers` and `_redirects` at the root if you move here.

### Vercel

```bash
vercel --prod
```

Framework preset: **Other**. Output directory: `.`. No build step.

### Any nginx

```nginx
server {
  listen 443 ssl http2;
  server_name goodbar.codedematrixtech.com;
  root /var/www/goodbar;
  index index.html;

  error_page 404 /404.html;

  location / {
    try_files $uri $uri/ =404;
  }

  location = /index.html {
    add_header Cache-Control "no-cache";
  }

  location /assets/ {
    add_header Cache-Control "public, max-age=86400";
  }
}
```

---

## 9. Operational notes

- **Deploy frequency:** every push to `main`. Documentation-only commits also
  redeploy; that is cheap and keeps the published artifact equal to `HEAD`.
- **Concurrency:** the workflow uses `group: pages` with `cancel-in-progress`, so
  rapid pushes cannot race each other.
- **Permissions:** `contents: read`, `pages: write`, `id-token: write` — the
  minimum required by `actions/deploy-pages`.
- **Branch protection:** recommended on `main` — require the `CI / quality` check
  and one review before merge.
- **Secrets:** none. The workflow uses the ephemeral `GITHUB_TOKEN`.

---

## 10. Domain checklist for the site owner

Because DNS changes require account access, hand this list to whoever manages
the Cloudflare zone:

1. Create `CNAME goodbar → walcott25.github.io`, proxy **off**.
2. In GitHub **Settings → Pages**, set the custom domain and wait for the
   certificate.
3. Enable **Enforce HTTPS**.
4. Re-check `https://goodbar.codedematrixtech.com/` and the 404 page.
5. Optionally re-enable the Cloudflare proxy with **Full (strict)** SSL.

Nothing else on `codedematrixtech.com` needs to change.
