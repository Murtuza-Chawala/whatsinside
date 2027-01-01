export default {
  name: 'Quake PAK archive',
  names: ['*.pak'],
  starts: '50 41 43 4B',
  shelf: 'Games',
  story: 'Quake from 1996 stores its game files together in an archive called a PAK. Unlike a ZIP, a PAK of this kind holds the files as they are, with a separate list of names, places and lengths. The letters PACK at the start tell this kind apart from other files with the same ending.',
  tip: 'Look through the list of files by name and size. Open or save an individual file here without needing to run the game. When saving, folder names are left out.',
  sources: ['https://quakewiki.org/wiki/.pak', 'https://github.com/id-Software/Quake/blob/master/WinQuake/common.c'],
  by: 'Murtuza-Chawala',

  read(f, show) {
    f.expect('Signature', 'PACK')
    const at = f.u32('Where the list of files is', 'Counted from the start of the archive.')
    const listLength = f.u32('Length of the list of files', 'Each entry is 64 bytes long.')
    if (listLength % 64) f.stop('The list of files does not contain whole 64-byte entries.')
    if (at < f.pos || at > f.size || listLength > f.size - at) f.stop('The list of files points outside the archive or into its header.')

    const count = listLength / 64
    show.fact('Files', count)
    if (count > 10_000) f.stop('There are too many files to list here (more than 10,000).')
    const entries = f.at(at, () => f.repeat('Entry', count, (_, node) => {
      const name = f.text('Name', 56, 'The path inside the archive, filled with zero bytes.', { as: 'latin1' })
      const where = f.u32('Where the file is', 'Counted from the start of the archive.')
      const length = f.u32('Length', 'How many bytes belong to this file.')
      if (!name) f.stop('An entry in the list has no name.')
      node.value = name
      return { name, where, length }
    }))
    show.table('Files', ['Name', 'Bytes'], entries.map(({ name, length }) => [name, length]))

    let room = 40_000_000, notSaved = 0
    for (const { name, where, length } of entries) {
      if (where > f.size || length > f.size - where) f.stop(`“${name}” points outside the archive.`)
      if (length && (where < f.pos || (listLength && where < at + listLength && where + length > at))) f.stop(`“${name}” overlaps the header or list of files.`)
      const bytes = f.at(where, () => f.bytes(name, length, 'Contents of this file.'))
      if (length <= room) {
        show.file(name, bytes, `From ${name}`)
        room -= length
      } else notSaved++
    }
    if (notSaved) show.fact('Saving files', `${notSaved} ${notSaved === 1 ? 'file is' : 'files are'} only listed, to keep the total offered for saving at most 40 MB.`)
  },

  samples: [
    {
      name: 'tide.pak',
      about: 'Three short text files, packed by hand for this page. Nothing from the game.',
      expect: ['Files: 3', 'progs/crab.txt | 23', 'maps/readme.txt | 36', 'sound/wave.txt | 8', 'crab.txt (23 bytes)', 'readme.txt (36 bytes)', 'wave.txt (8 bytes)'],
      data: `gz:
H4sIAAAAAAACA5WNMQ7CMBAEt0QWPe1JUCL7DREFBVKgo77gE7ZI4shnCPkdT4P8gGw1zcxeqsPpDOADoKJb5oZGbh9KGr2MPKk1daKOB6XYU5Ase0p9OxFT
iV6ocNOKNdeQkgZrhpzu6uaMLe+Cv7cGsAEwH7ks7DtZFNgC2AHQ9Oy9G/m1TMcRwOoHX/yvEGMPAQAA`,
    },
    {
      name: 'harbor.pak',
      about: 'Made from scratch for this page: the list lies between two little text files, names are out of storage order, and one file is empty.',
      expect: ['Files: 3', 'notes/tide.txt | 18', 'info/lantern.txt | 17', 'empty.txt | 0', 'tide.txt (18 bytes)', 'lantern.txt (17 bytes)', 'empty.txt (0 bytes)'],
      data: `base64:
UEFDSx0AAADAAAAAQSBsYW50ZXJuIGdsb3dzLgpub3Rlcy90aWRlLnR4dAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAN0AAAAS
AAAAaW5mby9sYW50ZXJuLnR4dAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAEQAAAGVtcHR5LnR4dAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA7wAAAAAAAABMb3cgdGlkZSBhdCBub29uLgo=`,
    },
  ],
}
