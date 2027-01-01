export default {
  name: 'Duke Nukem 3D GRP archive',
  names: ['*.grp'],
  starts: '4B 65 6E 53 69 6C 76 65 72 6D 61 6E',
  shelf: 'Games',
  story: 'Games such as Duke Nukem 3D and Shadow Warrior keep many of their files together in a GRP archive. The name of each file and its size are stored at the front; the files follow in the same order. The first twelve letters spell Ken Silverman, the creator of the Build game engine.',
  tip: 'Open the individual files here, or save them to look at separately. A game may contain pictures, sounds and maps in one archive.',
  sources: ['https://moddingwiki.shikadi.net/wiki/GRP_Format'],
  by: 'Murtuza-Chawala',

  // f reads the file from the start to the end. show puts things on the page.
  read(f, show) {
    f.expect('Signature', 'KenSilverman')
    const count = f.u32('Files')

    show.fact('Files', count)
    if (count > Math.floor(f.left / 16)) f.stop('The list of files is too long for this archive.')
    const entries = f.repeat('Entry', count, (_, node) => {
      const name = f.text('Name', 12, 'A DOS filename, filled with zero bytes.', { as: 'dos' })
      const length = f.u32('Length')
      node.value = name
      return { name, length }
    })
    show.table('Files', ['Name', 'Bytes'], entries.map(({ name, length }) => [name, length]))
    for (const { name, length } of entries) {
      const bytes = f.bytes(name, length, 'Contents of this file.')
      show.file(name, bytes)
    }
    if (f.left) f.unknown(f.left, 'Bytes after the listed files.')
  },

  samples: [
    {
      name: 'beach.grp',
      about: 'Three short text files, packed by hand for this page. Nothing from the game.',
      expect: ['Files: 3', 'CRAB.TXT | 23', 'TIDE.CON | 21', 'README.1ST | 38', 'CRAB.TXT (23 bytes)', 'TIDE.CON (21 bytes)', 'README.1ST (38 bytes)'],
      data: `base64:
S2VuU2lsdmVybWFuAwAAAENSQUIuVFhUAAAAABcAAABUSURFLkNPTgAAAAAVAAAAUkVBRE1FLjFTVAAAJgAAAEEgY3JhYiB3YWxrcyBzaWRld2F5cy4KLy8g
aGlnaCB0aWRlIGF0IG5pbmUKVGhyZWUgc21hbGwgdGV4dCBmaWxlcywgbm90aGluZyBlbHNlLgo=`,
    },
  ],
}
