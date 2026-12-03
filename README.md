# pikkoos.github.io

The landing page for [Pikko OS](https://github.com/pikkoos/pikko-os), served at **https://pikkoos.github.io/**.

It is plain HTML, CSS and JavaScript with no build step. GitHub Pages publishes the `main` branch as it is.

| File | What it is |
|---|---|
| `index.html` | The page |
| `assets/site.css` | Styles. Colours, glass, wallpaper and type follow the Pikko OS interface prototype and `brand/README.md` in pikko-os |
| `assets/site.js` | The working desktop mock-up in the hero, the install tabs and the copy buttons |
| `assets/fonts/` | Sora, Inter and IBM Plex Mono (SIL Open Font License), self-hosted so the page makes no third-party requests |
| `assets/brand/` | Logo, icons and the share image, copied from pikko-os |

The desktop in the hero runs only in the visitor's browser. Requests typed into it are matched by keywords; nothing is sent anywhere.

The apt repository stays at `https://pikkoos.github.io/pikko-os/`, published by the pikko-os release workflow. This site never touches it.

## Waitlist and page counts

- **Waitlist:** the form posts to Buttondown, newsletter `pikkoos`, with the tag `usb-installer`. Buttondown shows its own confirmation page.
- **Page counts:** GoatCounter at `pikkoos.goatcounter.com`. It sets no cookies and stores no personal data.

Both accounts belong to the founder. If either name changes, update it in `index.html`.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Wording rules

Same as `marketing/README.md` in pikko-os: no "world's first" claims, never promise "no malware", and label design targets as targets. The page says plainly which parts exist today.

## License

[Apache-2.0](LICENSE). The fonts are under the SIL Open Font License 1.1.
