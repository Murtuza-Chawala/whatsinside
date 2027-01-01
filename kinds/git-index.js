export default {
  name: 'Git index',
  names: ['index'],
  starts: '44 49 52 43',
  shelf: 'Programs',
  story: 'Git keeps this small file in a repository’s .git folder after you stage files. It records paths and the details Git uses to prepare the next commit, without storing the file contents here.',
  tip: 'Use git ls-files --stage in the repository to compare the staged object IDs. This reader supports version 2 and 3 indexes using SHA-1; it displays stored checksums, not verification.',
  sources: ['https://git-scm.com/docs/index-format'],
  by: 'Murtuza-Chawala',

  // f reads the file from the start to the end. show puts things on the page.
  read(f, show) {
    f.big().expect('Signature', 'DIRC')
    const version = f.u32('Version')
    show.fact('Version', version)
    if (version !== 2 && version !== 3) f.stop('Only version 2 and 3 Git indexes are read here.')
    const count = f.u32('Number of entries')
    show.fact('Entries', count, { first: true })
    show.fact('Careful', 'An index may reveal private file paths and computer details. Share only a sample you are allowed to share.')
    if (f.left < 20 || count > Math.floor((f.left - 20) / 64)) f.stop('The entry count does not fit in this SHA-1 index.')
    const entries = f.repeat('Entry', count, (_, node) => {
      const start = f.pos
      if (f.left < 84) f.stop('An index entry is cut short.')
      f.date('Metadata changed', 'unix')
      f.u32('Metadata change fraction (nanoseconds)')
      const modified = f.date('Contents changed', 'unix')
      f.u32('Content change fraction (nanoseconds)')
      f.u32('Device')
      f.u32('Inode')
      const mode = f.u32('File mode', '100644 is a regular file, 100755 executable, 120000 a symbolic link (octal).')
      f.u32('Owner ID')
      f.u32('Group ID')
      const size = f.u32('Cached size (bytes)')
      const objectId = [...f.bytes('SHA-1 object ID', 20)].map(b => b.toString(16).padStart(2, '0')).join('')
      const flags = f.u16('Flags', 'The low 12 bits give the path length; bits 12–13 give the stage.')
      if (flags & 0x4000) {
        if (version === 2) f.stop('Version 2 may not have extended flags.')
        if (f.left < 23) f.stop('Extended flags are cut short.')
        f.u16('Extended flags', 'Includes intent to add and skip worktree.')
      }
      const length = flags & 0xfff
      const available = f.left - 20
      const max = length === 0xfff ? available : Math.min(available, length + 1)
      const terminator = f.peek(max).indexOf(0)
      if (terminator < 0 || (length !== 0xfff && terminator !== length) || (length === 0xfff && terminator < length)) f.stop('The path does not have the stated length and zero terminator.')
      const name = f.textz('Path', undefined, { max: terminator + 1 })
      const padding = (8 - (f.pos - start) % 8) % 8
      if (f.left - 20 < padding || f.peek(padding).some(b => b !== 0)) f.stop('The entry padding is missing or not zero.')
      f.skip(padding, 'Zero padding to an eight-byte boundary')
      node.value = name
      return [name, size, modified ? modified.toISOString() : 'not set', mode.toString(8), (flags >> 12) & 3, objectId]
    })
    show.table('Files', ['Name', 'Size (bytes)', 'Modified (UTC)', 'Mode (octal)', 'Stage', 'Object ID'], entries)
    while (f.left > 20) {
      if (f.left < 28) f.stop('An extension header is cut short.')
      const signature = f.text('Extension signature', 4, undefined, { as: 'latin1' })
      const size = f.u32('Extension size')
      if (size > f.left - 20) f.stop('An extension would run into the index checksum.')
      if (signature === 'link') show.fact('Split index', 'Shared entries are in a separate index; this table is not the entire staged list.')
      f.unknown(size, 'Extension contents are not read here.')
    }
    const checksum = [...f.bytes('Index checksum (SHA-1)', 20)].map(b => b.toString(16).padStart(2, '0')).join('')
    show.fact('Stored checksum', checksum)

  },

  samples: [
    {
      name: 'index',
      about: 'Made by git from two tiny files. The numbers of the computer it was made on are blanked out.',
      expect: ['notes/crab.txt | 9', 'fd64dbd07a'],
      data: `gz:
H4sIAAAAAAACA3PxDHJmYGBgAuEsiaUMIACjGRgYGCFyjUsYGJhfQDADp/g1WSeDT7NnafDztvumn9guUrJ/PwNfXn5JarF+clFikl5JRQmyOQTMY/2bcvtC
1U734w47lS1/166pKHVKW8XAVZSamJKbCjMLBFr+FEq8ij1Rf3nvSu0tNYfely8uvwgAmNcgEsAAAAA=`,
    },
  ],
}
