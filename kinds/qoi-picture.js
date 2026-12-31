export default {
  name: 'QOI picture',
  names: ['*.qoi'],
  starts: '71 6F 69 66',
  shelf: 'Pictures',
  story: 'QOI means “Quite OK Image”. Dominic Szablewski made the format in 2021 so that a picture could be saved and opened with a small amount of code, while still having a file size close to PNG. Games and small tools use it, but most browsers and picture viewers still don’t open it.',
  tip: 'GIMP, ImageMagick and some game tools open it. They can also save it as PNG so that any browser can show it.',
  sources: ['https://qoiformat.org/qoi-specification.pdf'],
  by: 'Fr0styBox',

  read(f, show) {
    const h = f.group('Header', () => {
      f.big().expect('Signature', 'qoif')
      const width = f.u32('Width', 'In dots.')
      const height = f.u32('Height', 'In dots.')
      const channels = f.pick('Channels', 1, { 3: '3, without see-through dots', 4: '4, with see-through dots' })
      const linear = f.pick('Colour space', 1, { 0: 'standard colours', 1: 'linear' })
      return { width, height, channels, linear }
    })

    show.fact('Size', `${h.width} × ${h.height}`)
    show.fact('See-through dots', h.channels === 4 ? 'Yes' : 'No')
    show.fact('Colour space', h.linear === 1 ? 'Linear' : 'Standard')

    if (!h.width || !h.height) f.stop('The picture has no dots.')
    if (h.width * h.height > 24_000_000) f.stop('This picture is too big to draw here.')
    if (f.left < 8) f.stop('The end of the file is missing.')

    const data = f.peek(f.left - 8)
    const total = h.width * h.height
    const pixels = new Uint8Array(total * 4)
    const index = new Uint32Array(64)
    let r = 0, g = 0, b = 0, a = 255
    let dots = 0, at = 0

    const put = () => {
      const o = dots * 4
      pixels[o] = r
      pixels[o + 1] = g
      pixels[o + 2] = b
      pixels[o + 3] = a
      dots++
    }
    const remember = () => {
      index[(r * 3 + g * 5 + b * 7 + a * 11) % 64] = ((r << 24) | (g << 16) | (b << 8) | a) >>> 0
    }

    while (dots < total && at < data.length) {
      const op = data[at++]
      if (op === 0xfe) {
        if (at + 3 > data.length) break
        r = data[at++]
        g = data[at++]
        b = data[at++]
      } else if (op === 0xff) {
        if (at + 4 > data.length) break
        r = data[at++]
        g = data[at++]
        b = data[at++]
        a = data[at++]
      } else if (op < 0x40) {
        const p = index[op]
        r = p >>> 24
        g = (p >>> 16) & 255
        b = (p >>> 8) & 255
        a = p & 255
      } else if (op < 0x80) {
        r = (r + ((op >> 4) & 3) - 2) & 255
        g = (g + ((op >> 2) & 3) - 2) & 255
        b = (b + (op & 3) - 2) & 255
      } else if (op < 0xc0) {
        if (at >= data.length) break
        const next = data[at++]
        const dg = (op & 0x3f) - 32
        r = (r + dg + (next >> 4) - 8) & 255
        g = (g + dg) & 255
        b = (b + dg + (next & 0x0f) - 8) & 255
      } else {
        const run = (op & 0x3f) + 1
        for (let i = 0; i < run && dots < total; i++) put()
        continue
      }
      remember()
      put()
    }

    if (dots < total) {
      f.bytes('Dots read so far', at, 'A byte from 192 up means: repeat the next colour that often, minus 192.')
      f.stop('The picture data ends before every dot is drawn.')
    }

    f.bytes('Dots', at, 'A byte from 192 up means: repeat the last colour that often, minus 192.')
    f.expect('End mark', [0, 0, 0, 0, 0, 0, 0, 1], 'Seven zeros and a one mark the end.')
    if (f.left) f.unknown(f.left)

    show.picture('The picture', { width: h.width, height: h.height, pixels })
  },

  samples: [
    {
      name: 'boat.qoi',
      about: 'A small boat, drawn with a few lines of Python for this page.',
      expect: ['48 × 36', '(picture, 48 × 36)'],
      data: `base64:
cW9pZgAAADAAAAAkBAH+qNbo/f33/v/UAMEz3P76+vUzyxbDM9o4wDPKFsUz2TjAM8kWxzPXOMEzyRbHM9Y4wjPJFscz1TjDM/7wih0zxxbHM9U4wzMCwDPH
FsUz1TjEMwLBM8cWwzPVOMUzAsIzxxbBM9Y4xTMCwjPhOMYzAsMz3zjHMwLEM904yDMCxTPcOMgzAsYz2jjJMwLHM9g4yjMCxzPXOMszAsgz1jjLMwLJM9Q4
zDMCyjPR/ng8KN8zziHdM8f+K26gxyHbPNIh2TzUIdc81iHVPNgh0zz9/f399AAAAAAAAAAB`,
    },
  ],
}
