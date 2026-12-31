#!/usr/bin/env python3
"""Builds the bitMessages site (v3) from template.html, one page per language.

English is index.html at the root; every other language is <code>/index.html.
Strings live in i18n/<code>.json; a missing key falls back to English.

Inlines the line drawings and the wordmark from the store header SVG,
and the brand logos from Simple Icons (CC0, simple-icons 16.41.0).
"""
import json, pathlib, re, html

# Design preview only: the support card's Open Collective button opens donate-prototype.html.
# Set to False before the site goes live, until donations open (Ruslan, Dec 29).
SHOW_DONATE_PROTOTYPE = False

here = pathlib.Path(__file__).parent
t = (here / "template.html").read_text()
icons = json.loads((here / "icons.json").read_text())
draw = (here / "draw.svgpart").read_text()
logo_g = (here / "logo.svgpart").read_text()

def icon(name, fill="currentColor", cls=""):
    p = icons[name]["path"]
    return f'<svg viewBox="0 0 24 24" aria-hidden="true"{cls}><path fill="{fill}" d="{p}"/></svg>'

LOGO = f'<svg viewBox="1100 690 1680 280" role="img" aria-label="bitMessages">{logo_g}</svg>'
CHEV = '<svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
BURGER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'


# The live address (GitHub Pages of bitMessages/bitMessages.github.io).
# Google wants absolute URLs in hreflang and canonical links.
SITE_URL = "https://bitmessages.github.io/"
# Where the join-the-test steps send people.
GROUP_URL = "https://groups.google.com/g/bitmessages"
PLAY_OPTIN = "https://play.google.com/apps/testing/com.yet1other.bit"
PLAY_STORE = "https://play.google.com/store/apps/details?id=com.yet1other.bit"
TESTFLIGHT = "https://testflight.apple.com/join/V98KYF3M"
# False while Apple reviews the first external build: the iPhone step then shows
# "Link coming soon" and its TestFlight badge does nothing. Set True once the link lets people in.
TESTFLIGHT_OPEN = False
APK_URL = "https://github.com/bitMessages/bitMessages/releases/latest"
REPO = "https://github.com/bitMessages/bitMessages"
LANGS = json.loads((here / "i18n" / "langs.json").read_text())
EN = json.loads((here / "i18n" / "en.json").read_text())
GLOBE = ('<svg class="globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/>'
         '<path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>')
GROUP = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7 0a3 3 0 1 0 0-6M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16.5 14.6c2.6.3 4.4 2.2 5 5.4" '
         'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>')
DARK = ("--paper:#07110A;--paper2:#132219;--paper3:#1B2D22;--surface:#0D1912;--nav:rgba(13,25,18,.82);--ink:#E8F0E4;"
        "--muted:#93A79A;--line:rgba(232,240,228,.12);--primary:#00FF44;--primary-fg:#04140A;--primary-hover:#66FF8C;"
        "--shadow:0 24px 48px -20px rgba(0,0,0,.75);--beta-line:rgba(232,240,228,.1);color-scheme:dark;")
DARKVARS = (f":root[data-theme=dark]{{{DARK}}}\n"
            f"@media (prefers-color-scheme:dark){{:root:not([data-theme=light]){{{DARK}}}}}")
MOON = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
SUN = ('<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/>'
       '<path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>')
BUBBLE = '<svg viewBox="0 0 8 7" aria-hidden="true"><path d="M2 0H6V1H7V2H8V4H7V5H6V6H3V7H1V6H2V5H1V4H0V2H1V1H2Z"/></svg>'

def path_for(code):
    return "" if code == "en" else code + "/"

def build(code, name, direction, bcp):
    s = dict(EN)
    if code != "en":
        s.update(json.loads((here / "i18n" / f"{code}.json").read_text()))
    esc = lambda k: html.escape(s[k], quote=True)
    up = "" if code == "en" else "../"
    badge_play = (f'<a class="badge" href="{PLAY_STORE}" aria-label="{esc("play_l")}">'
                  + icon("siGoogleplay", "#fff") + f'<span><small>{esc("play_s")}</small><strong>Google Play</strong></span></a>')
    badge_ios = (f'<a class="badge" href="{TESTFLIGHT}" aria-label="{esc("ios_l")}">'
                 + icon("siApple", "#fff") + f'<span><small>{esc("ios_s")}</small><strong>TestFlight</strong></span></a>')
    # the hero badges take the visitor to that platform's install steps further down
    hero_play = badge_play.replace(f'href="{PLAY_STORE}"', 'href="#join-android"')
    hero_ios = badge_ios.replace(f'href="{TESTFLIGHT}"', 'href="#join-iphone"')
    if not TESTFLIGHT_OPEN:
        badge_ios = (badge_ios.replace(f'href="{TESTFLIGHT}"', 'href="#" data-placeholder="testflight"')
                     + f'<p class="note">{esc("soon")}</p>')
    oc = (f'<a class="btn btn-ghost" href="{up}donate-prototype.html' + ('' if code == 'en' else f'#from-{code}') + '">' if SHOW_DONATE_PROTOTYPE
          else '<a class="btn btn-ghost" href="#" data-placeholder="opencollective">')
    badge_ph = (f'<a class="badge ph" href="#" data-placeholder="product-hunt" aria-label="{esc("ph_l")}">'
                + icon("siProducthunt", "#DA552F") + f'<span><small>{esc("ph_s")}</small><strong>Product Hunt</strong></span></a>')
    steps = []
    for i, img in enumerate(["s3", "s4", "s5", "s6"]):
        k = f"s{i+1}"
        steps.append(f'''<article class="step" data-tag="{esc(k+'t')}">
          <span class="n">0{i+1}</span>
          <h3>{esc(k+'h')}</h3>
          <p>{esc(k+'p')}</p>
          <div class="inline"><svg class="art" viewBox="0 0 3840 1646" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#art"/></svg>
            <div class="shot"><img src="img/{img}.webp" width="660" height="1434" alt="bitMessages: {esc(k+'t')}" loading="lazy"></div></div>
        </article>''')
    row = "<ul>" + "".join(f"<li>{esc(f't{i}')}{BUBBLE}</li>" for i in range(1, 10)) + "</ul>"
    ticker = row + row.replace("<ul>", '<ul aria-hidden="true">', 1)
    faq = "".join(f'<details class="rv"><summary>{esc(f"q{i}")}<i aria-hidden="true"></i></summary><div class="a"><p>{esc(f"a_{i}")}</p></div></details>' for i in range(1, 7))
    alts = []
    for c, _, _, b in LANGS:
        alts.append(f'<link rel="alternate" hreflang="{b}" href="{SITE_URL or up}{path_for(c) or ("./" if not SITE_URL and not up else "")}">')
    alts.append(f'<link rel="alternate" hreflang="x-default" href="{SITE_URL or up or "./"}">')
    alts.append(f'<link rel="canonical" href="{SITE_URL}{path_for(code)}">' if SITE_URL else "")
    links = "".join(f'<a href="{up}{path_for(c)}index.html" lang="{b}" dir="{d}" hreflang="{b}"' + (' aria-current="page"' if c == code else "") + f'>{n}</a>' for c, n, d, b in LANGS)
    out = (t.replace("%%LANG%%", bcp).replace("%%DIR%%", direction).replace("%%LANGNAME%%", html.escape(name)).replace("%%LANGCODE%%", code.upper() if len(code)<4 else code.split("-")[0].upper()+"-"+code.split("-")[1])
            .replace("%%ALTERNATES%%", "\n".join(a for a in alts if a)).replace("%%LANGLINKS%%", links).replace("%%GLOBE%%", GLOBE).replace("%%GROUP%%", GROUP)
            .replace("%%LOGO%%", LOGO).replace("%%CHEV%%", CHEV).replace("%%BURGER%%", BURGER)
            .replace("%%GH%%", icon("siGithub")).replace("%%OC%%", icon("siOpencollective"))
            .replace("%%HERO_PLAY%%", hero_play).replace("%%HERO_IOS%%", hero_ios).replace("%%OC_LINK%%", oc).replace("%%GROUP_URL%%", GROUP_URL).replace("%%PLAY_OPTIN%%", PLAY_OPTIN).replace("%%APK_URL%%", APK_URL).replace("%%PLAYICON%%", icon("siGoogleplay")).replace("%%BADGE_PLAY%%", badge_play).replace("%%BADGE_IOS%%", badge_ios).replace("%%BADGE_PH%%", badge_ph)
            .replace("%%STEPS%%", "\n        ".join(steps)).replace("%%DRAW%%", '<use href="#art"/>'))
    out = out.replace('<a class="skip"', f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="art" viewBox="0 0 3840 1646">{draw}</symbol></svg>\n<a class="skip"', 1)
    out = (out.replace("%%DARKVARS%%", DARKVARS).replace("%%MOON%%", MOON).replace("%%SUN%%", SUN)
              .replace("%%TICKER%%", ticker).replace("%%FAQ%%", faq)
              .replace("%%MARK%%", BUBBLE.replace('<svg ', '<svg class="mark" ', 1)))
    if not SHOW_DONATE_PROTOTYPE:  # no launch page and no donations yet: the support card stays off the site
        out = re.sub(r"<!--support-->.*?<!--/support-->\s*", "", out, flags=re.S)
        assert out.count("data-placeholder=") == (0 if TESTFLIGHT_OPEN else 1), code
    out = re.sub(r"\{\{(\w+)\}\}", lambda m: esc(m.group(1)), out)
    if up:  # pages one folder down reach the shared assets one level up
        out = re.sub(r'((?:src|href)=")(img|fonts)/', r"\1../\2/", out).replace("url(fonts/", "url(../fonts/")
    assert "%%" not in out and "{{" not in out, code
    dest = here / path_for(code) / "index.html"
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(out)
    return len(out)

import sys
only = sys.argv[1:]
for c, n, d, b in LANGS:
    if only and c not in only: continue
    if c != "en" and not (here / "i18n" / f"{c}.json").exists():
        print("missing", c); continue
    size = build(c, n, d, b)
print("built", len(only) or len(LANGS), "last", size // 1024, "KB")
