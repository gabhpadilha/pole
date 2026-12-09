const tbl = (t, head, rows, num = []) => `<h3>${t}</h3><table><tr>${head.map((h, i) => `<th class="${num.includes(i) ? 'n' : ''}">${h}</th>`).join('')}</tr>${rows.map((r) => `<tr class="${r.tot ? 'tot' : ''}">${r.map((c, i) => `<td class="${num.includes(i) ? 'n' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const list = (t, items) => `<h3>${t}</h3><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const prog = (sc) => { let n = 0; const tot = sc.filter((s) => !s.cover).length; for (const s of sc) if (!s.cover) s.p = ++n / tot; return sc; };
module.exports = { tbl, list, prog };
