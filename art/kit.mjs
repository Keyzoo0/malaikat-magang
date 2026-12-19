// Alat gambar: palet cetak murah ala mainan kertas, titik raster, paku payung.
// Author : Zainul - Engineer PT. Elmecon Multikencana
export const INK = '#221A4A';
export const P = { magenta: '#F0338A', pink: '#FF9CC8', cyan: '#1BA7E0', teal: '#12A08D', yellow: '#FFD21E', orange: '#FF8A1F', red: '#E8312F', green: '#3DAA4B', cream: '#FFF6DF', card: '#C69A62' };
const D = { skin: ['#F0864C', 7, 2.1], mag: [P.magenta, 8, 2.5], ink: [INK, 8, 2.2], org: [P.orange, 8, 2.6], cyan: [P.cyan, 8, 2.1], grn: ['#0E6B3C', 8, 2.5], yel: [P.yellow, 9, 2.7], wht: ['#FFFFFF', 10, 2.6] };
/** Atribut fill titik raster. Pola didefinisikan di DEFS yang selalu disisipkan. */
export const dots = (k) => `fill="url(#d-${k})"`;
export const DEFS = `<defs>${Object.entries(D).map(([k, [c, s, r]]) => `<pattern id="d-${k}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/></pattern>`).join('')}</defs>`;
export const g = (x, y, s, extra = '') => `<g transform="translate(${x} ${y}) ${extra}">${s}</g>`;
/** Paku payung kuningan di sendi boneka. */
export const pin = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#E0A93B" stroke="${INK}" stroke-width="2.4"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#FFF3C4"/>`;
/** Definisi sprite: ukuran, titik sumbu (pivot), isi SVG. ox/oy = geser isi. */
export const S = (w, h, px, py, body, o = {}) => ({ w, h, px: px + (o.ox ?? 0), py: py + (o.oy ?? 0), body: o.ox || o.oy ? g(o.ox ?? 0, o.oy ?? 0, body) : body, border: o.border ?? 7 });
export const text = (x, y, s, size, fill = INK, o = {}) => `<text x="${x}" y="${y}" font-family="${o.font ?? 'Chango'}" font-weight="${o.w ?? 400}" font-size="${size}" text-anchor="${o.a ?? 'middle'}" fill="${fill}" ${o.stroke ? `stroke="${o.stroke}" stroke-width="${o.sw ?? 4}" paint-order="stroke" stroke-linejoin="round"` : ''} ${o.x ?? ''}>${s}</text>`;
