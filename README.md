# Second Draft

A short browser game (about 15 minutes) about the stories our minds tell about us.

A pompous Narrator tells every story in the harshest way possible, and in this world the Narrator's words come true. You catch the unfair parts of each line and rewrite it into something **fair and true**. Those are the only lines that hold. Hollow, over-the-top praise falls apart on purpose.

## How to play

Open `index.html` in a browser. There is nothing to install or build.

Each chapter goes like this:

1. **Listen.** The Narrator introduces the scene.
2. **Catch.** The Narrator attacks one of your friends, and the world changes for the worse. Tap the unfair parts of the line. There are four kinds of unfair thinking:
   - **All-or-nothing:** "always", "never"
   - **Mind-reading:** "everyone thinks..."
   - **Fortune-telling:** "it's going to go wrong"
   - **Labeling:** a whole person reduced to one rude word
3. **Rewrite.** Pick the line that's fair and true. The world reacts:
   - **Fair and true:** the path opens.
   - **Fake-positive:** the Narrator scoffs, and the change wobbles and collapses.
   - **Still harsh:** nothing changes.
4. **Look closer (✦).** Each scene hides a true detail. Finding it adds a margin note and unlocks a stronger rewrite.

Each friend's "flaw" turns out to be the strength that solves their chapter. In the last chapter, the Narrator turns on **you**, and your options are the same fair words you used for your friends, turned around.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page shell: title, about and game screens |
| `style.css` | Look and feel, world visuals and animations |
| `engine.js` | Scene flow: catch, rewrite, margin notes, echoes, ending |
| `scenes.js` | All the words: chapters, Narrator lines, rewrites, ending |

## Adding or changing a scene

All content is in `scenes.js`. The comment at the top of that file describes each field. In short:

- `harsh` is the Narrator's line split into parts. A part with `d` (`allnothing`, `mind`, `fortune` or `label`) is a distortion the player must catch.
- `rewrites` lists the options. `type` is `fair`, `fake` or `harsh`. `needs` names the margin note required to unlock an option. `echo` is how a fair rewrite sounds when turned toward the player in the last chapter.
- `world` picks the visual setting (`bridge`, `door`, `village` or `ending`). A new setting needs a builder in `WORLDS` in `engine.js` and matching styles in `style.css`.
