<p align="center"><img src="docs/xray.png" alt="The X-ray of a winmail.dat file: orange words, blue numbers and green things inside, with the two attached files listed above it" width="760"></p>

# What’s inside?

**Open the files nothing else will.** Drop in a `winmail.dat`, a Windows shortcut, a `.DS_Store`, a save game or a song from an Amiga. You see what is in it, in plain words, and what every single byte is for.

**[Open a file](https://matrixlolz.github.io/whatsinside/)** · **[Write a reader in your browser](https://matrixlolz.github.io/whatsinside/workshop/)** · **[Good first issues](https://github.com/matrixlolz/whatsinside/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)**

Nothing is uploaded. The page is not even allowed to go online, so a file you open stays with you.

## Three ways to use it

**On the web:** [matrixlolz.github.io/whatsinside](https://matrixlolz.github.io/whatsinside/), on a computer or a phone.

**On the command line** (needs [Node](https://nodejs.org) 20 or newer, and nothing else):

```
npx github:matrixlolz/whatsinside winmail.dat              # what is in it
npx github:matrixlolz/whatsinside winmail.dat --save out   # get the attachments out
npx github:matrixlolz/whatsinside winmail.dat --bytes      # explain every byte
```

**For Claude and other AI agents**, which can’t read such files by themselves:

```
/plugin marketplace add matrixlolz/whatsinside
/plugin install whatsinside@whatsinside
```

or, for any agent that speaks MCP: `npx -y github:matrixlolz/whatsinside mcp`

## What it opens

<!-- kinds: made by "npm run readme" -->
| | 32 kinds so far |
|---|---|
| Mail | [`.msg`](https://matrixlolz.github.io/whatsinside/open/outlook-msg/) Outlook message<br>[`winmail.dat`](https://matrixlolz.github.io/whatsinside/open/winmail-dat/) Outlook mail packet |
| Windows | [`$I…`](https://matrixlolz.github.io/whatsinside/open/recycle-bin/) Windows Recycle Bin note<br>[`thumbs.db`](https://matrixlolz.github.io/whatsinside/open/thumbs-db/) Windows folder of small pictures<br>[`.lnk`](https://matrixlolz.github.io/whatsinside/open/windows-shortcut/) Windows shortcut |
| Mac | [`.plist`](https://matrixlolz.github.io/whatsinside/open/apple-plist/) Apple property list (binary)<br>[`.DS_Store`](https://matrixlolz.github.io/whatsinside/open/ds-store/) Mac folder note (.DS_Store) |
| Games | [`.wad`](https://matrixlolz.github.io/whatsinside/open/doom-wad/) Doom WAD<br>[`.grp`](https://matrixlolz.github.io/whatsinside/open/duke-grp/) Duke Nukem 3D GRP archive<br>[`level.dat`](https://matrixlolz.github.io/whatsinside/open/minecraft-nbt/) Minecraft data file (NBT)<br>[`.nes`](https://matrixlolz.github.io/whatsinside/open/nes-game/) NES game (iNES)<br>[`.pak`](https://matrixlolz.github.io/whatsinside/open/quake-pak/) Quake PAK archive |
| Music | [`.mod`](https://matrixlolz.github.io/whatsinside/open/amiga-module/) Amiga music module (MOD)<br>[`.mid`](https://matrixlolz.github.io/whatsinside/open/midi-song/) MIDI song |
| Pictures | [`.ase`](https://matrixlolz.github.io/whatsinside/open/adobe-swatches/) Adobe swatch file (ASE)<br>[`.gbr`](https://matrixlolz.github.io/whatsinside/open/gimp-brush/) GIMP brush<br>[`.jpg`](https://matrixlolz.github.io/whatsinside/open/jpeg/) JPEG photo<br>[`.pcx`](https://matrixlolz.github.io/whatsinside/open/pcx-picture/) PCX picture<br>[`.png`](https://matrixlolz.github.io/whatsinside/open/png/) PNG picture<br>[`.qoi`](https://matrixlolz.github.io/whatsinside/open/qoi-picture/) QOI picture<br>[`.ico`](https://matrixlolz.github.io/whatsinside/open/windows-icon/) Windows icon or mouse pointer |
| Archives | [`.gz`](https://matrixlolz.github.io/whatsinside/open/gzip/) gzip packed file<br>[`.tar`](https://matrixlolz.github.io/whatsinside/open/tar-archive/) TAR archive<br>[`.torrent`](https://matrixlolz.github.io/whatsinside/open/torrent/) Torrent file<br>[`.zip`](https://matrixlolz.github.io/whatsinside/open/zip/) ZIP archive |
| Data | [`.dbf`](https://matrixlolz.github.io/whatsinside/open/dbase-table/) dBase table<br>[`.npy`](https://matrixlolz.github.io/whatsinside/open/numpy-array/) NumPy array<br>[`.db`](https://matrixlolz.github.io/whatsinside/open/sqlite-database/) SQLite database |
| Programs | [`.mo`](https://matrixlolz.github.io/whatsinside/open/gettext-translations/) Program translation (MO)<br>[`index`](https://matrixlolz.github.io/whatsinside/open/git-index/) Git index |
| AI models | [`.gguf`](https://matrixlolz.github.io/whatsinside/open/gguf-model/) GGUF model<br>[`.safetensors`](https://matrixlolz.github.io/whatsinside/open/safetensors-model/) Safetensors model |
<!-- /kinds -->

For files that nobody has explained yet, you still get the words in them, other files hidden inside, and a hint whether they are packed or locked.

## Add the kind of file you know

There are thousands of kinds of files, and for most of them somebody out there knows exactly how they work. Each one here is **a single small JavaScript file**:

```js
export default {
  name: 'High scores of Space Potato',
  names: ['*.potato'],
  starts: '53 43 4F 52',
  // …a few words about it, and a sample
  read(f, show) {
    f.expect('Signature', 'SCOR')
    const scores = f.repeat('Player', f.u16('How many players'), () => [
      f.textz('Name'),
      f.u32('Points', 'A cow is worth 50.'),
    ])
    show.table('High scores', ['Name', 'Points'], scores)
  },
}
```

That gives you a page on the website with your name on it, the X-ray with every byte in colour, the command line tool and the version for AI agents. An automatic check tells you in plain words if something is missing. You can do all of it [in your browser](https://matrixlolz.github.io/whatsinside/workshop/), with nothing to install.

[CONTRIBUTING.md](CONTRIBUTING.md) tells you how, and [docs/READERS.md](docs/READERS.md) explains everything a reader can do, in ten minutes.

## How is this different?

- **File viewers** show you common files. This one is for the odd ones, and it takes new kinds from anybody.
- **[Kaitai Struct](https://kaitai.io), [ImHex](https://imhex.werwolv.net) and [fq](https://github.com/wader/fq)** are great tools for people who work with bytes all day. Here the contents come first and every field has a note for people who don’t.

## Safe to use on strange files

Files are read, never run. Each one is opened in a separate worker that is stopped after 30 seconds, packed data can’t grow without limit, and every reader is tested with more than a hundred damaged copies of its sample. If you find a way around that, please see [SECURITY.md](SECURITY.md).

## Use it in your own program

```js
import { open } from 'whatsinside'
const { kind, report } = await open(bytes, 'winmail.dat')
```

What’s inside? has no dependencies. It is looked after by [matrixlolz](https://github.com/matrixlolz). [MIT licence](LICENSE), samples included. The B612 font on the website is under the [Open Font License](site/fonts/LICENSE.txt).
