# jims-space.github.io

The Jims website, at https://jims.space/, plus the files every Jims site shares.

| Site | Repo | What's there |
|---|---|---|
| [Website](https://jims.space/) | This one | The public site, the academy and the crew room: handbook, quiz, radio, JimFlix, Lawn Duty and hangar |
| [Brand kit](https://jims.space/brand-kit/) | [brand-kit](https://github.com/jims-space/brand-kit) | Downloads, and the makers: stationery, posters, medals, Employee of the Month, briefings, reports and overlays |
| [Video maker](https://jims.space/video-maker/) | [video-maker](https://github.com/jims-space/video-maker) | Intros, outros and bulletins |
| [Films](https://jims.space/films/) | [films](https://github.com/jims-space/films) | New JimFlix films. The address itself forwards to JimFlix |

| Folder here | What it holds |
|---|---|
| `assets/` | The website's pictures, styles and scripts |
| `shared/` | Fonts, drawing, forms, styles and the video player, used by all three sites |
| `training/` | The academy's films, and JimFlix films from before 27 December 2026. `name.mp4`, `name-discord.mp4` and `name.jpg` |
| `radio/`, `tv/`, `quiz/`, `handbook/`, `hangar/`, `lawn-duty/` | The crew room |
| `refit/` | Three ideas for a different home page |

The folders for the makers only forward to the brand kit, so old links and OBS scenes keep working. The website used to live at `/jims-site/`, and [jims-site](https://github.com/jims-space/jims-site) forwards those addresses here.

## Changing it

Each page is a plain HTML file, so edit it and commit. Styles are in `assets/site.css`. There is no build step.

To add a news post, copy one of the `news-*.html` files, change the words, then add a link to it in `news.html`.

GitHub Pages allows 1 GB for the whole folder, so keep an eye on the size of new films.

---

Jims is a Star Citizen player organisation. This is unofficial fan content and is not affiliated with Cloud Imperium Games. Star Citizen and its imagery belong to their owners.
