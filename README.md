# bitmessages.github.io

The website of [bitMessages](https://github.com/bitMessages/bitMessages), served by GitHub Pages at https://bitmessages.github.io/.

## Build

The pages are built from `template.html` and the strings in `i18n/<code>.json`, one page per language (64 languages, the same as bitchat). English is `index.html`; every other language is `<code>/index.html`. A missing string falls back to English.

```bash
python3 build.py          # every language
python3 build.py ru de    # only these
python3 i18n/check.py     # every language has every key
```

Commit the built pages together with the change to the template or the strings, because GitHub Pages serves the files as they are.

## Settings in build.py

- `SITE_URL`: the live address, used for the canonical and hreflang links.
- `GROUP_URL`, `PLAY_OPTIN`, `PLAY_STORE`, `TESTFLIGHT`, `APK_URL`: where the join-the-beta steps send people.
- `TESTFLIGHT_OPEN`: `False` while Apple reviews the build. The iPhone step then says the link is coming soon. Set it to `True` and rebuild once the TestFlight link lets people in.
- `SHOW_DONATE_PROTOTYPE`: keep `False`. Donations stay off the site until Open Collective approves the project.

## Licenses

The site follows the app: GNU GPL version 3. Brand icons come from [Simple Icons](https://simpleicons.org) (CC0). The fonts Newsreader and Roboto Flex are under the SIL Open Font License 1.1 (`fonts/`).
