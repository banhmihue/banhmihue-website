# Banh Mi Hue website

Static website for **Banh Mi Hue**, a family-owned Vietnamese sandwich shop at Unit 2 - 127 MacNab St N, Hamilton, ON.

Plain HTML and CSS with a few lines of JavaScript (footer year only). No build step.

## Layout

```
netlify.toml          Netlify config (publishes site/)
site/
  index.html          The whole site (single page)
  styles.css
  robots.txt, sitemap.xml
  assets/             Logo, favicon, photos (WebP), Open Graph image
  downloads/
    banh-mi-hue-menu.pdf   Printed menu (compressed copy, ~1.3 MB)
```

## Preview locally

```bash
cd site && python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Hosted on Netlify's free tier. See the Netlify site settings for whether it builds from this GitHub repo automatically.

## Content sources

- **Menu items, descriptions, prices, hours, phone, email, address:** Christine's official printed menu PDF (Nov 2026), pages 1 and 2. One correction: the printed catering menu shows C6 Fried Pork Spring Rolls "200: $20"; Christine confirmed it is $200, and the site shows $200.
- **About Us text:** the previous banhmihue.ca site (Wayback Machine snapshot, Aug 2026).
- **Social links:** the previous banhmihue.ca site.
- **DoorDash order link:** the previous site's "Order Now" page (2025). Used only as a link, never for prices.

Open questions are listed in [CONTENT-TODO.md](CONTENT-TODO.md).
