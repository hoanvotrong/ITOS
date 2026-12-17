/* Điều độ khai thác — Bãi container: sơ đồ bãi ICD VNL
   Sơ đồ vẽ lại từ bản vẽ "MB BÃI ICD 25.09.2026 - PA2" (repo ITOS, screens-hungthai.jsx):
   5 khu A–E, 81 block, sức chứa thiết kế 12.386 TEU.
   Vị trí cont: Line – Row – Tier. Mỗi block vẽ trên sơ đồ là 1 line (chốt 17/12, bỏ chiều cột C1–C4).
   Row: ô 01, 02, 03…; cont đặt vuông góc với line nên mỗi row chứa đúng 1 cont, 20' hay 40'/45' đều 1 row (chốt 17/12). Tier: 1..5 (chốt 25/11).
   Trong code vẫn gọi line là "block" (b) và row là "bay"; pos.lane luôn = 1 (dữ liệu cũ có lane 2–4 được gộp, trùng chỗ thì "cần xếp lại"). Quy tắc xếp cont: YD_RULES — KHTH/TP bật tắt trên màn hình.
   Hệ thống là nơi ghi vị trí chính (phương án A) — xếp bãi, đảo chuyển ghi tại đây. */

const YD_YARDS = {
  A: { name: "Bãi 1", zone: "Khu A", cap: 1080 },
  B: { name: "Bãi 2", zone: "Khu B", cap: 1060 },
  C: { name: "Bãi 3", zone: "Khu C", cap: 3578 },
  D: { name: "Bãi 4", zone: "Khu D", cap: 5746 },
  E: { name: "Bãi depot", zone: "Khu E", cap: 922 },
};
const YD_LANES = 1, YD_TIERS = 5; /* mỗi line 1 dãy (chốt 17/12) · 5 tier (chốt 25/11) */
const YD_REEFER = ["B1", "B2", "B3"];

const YD_BLOCKS = (() => {
  const out = [];
  const add = (id, yard, x, y, w, h, rows, boxes, rot) => out.push({ id, yard, x, y, w, h, rows, boxes, cap: boxes * 2, rot });
  [[20,77],[21,81],[22,85],[22,85],[22,85],[22,85],[23,89],[24,93],[25,97],[26,101],[26,101],[27,105],[28,109],[29,113],[30,117]]
    .forEach((r, i) => { const yb = 535 - i * 16.3; add("D" + (i + 1), "D", 912, yb - 14.5, 67 + 26 * i / 14, 14.5, r[0], r[1]); });
  const dLx = [766, 751, 772, 760, 769, 778, 791, 800, 809];
  [[39,153],[44,173],[37,145],[41,161],[38,149],[35,137],[31,121],[28,109],[25,97]]
    .forEach((r, i) => { const yb = 535 - i * 16.25; add("D" + (16 + i), "D", dLx[i], yb - 14.5, 886 - dLx[i], 14.5, r[0], r[1]); });
  const dSx = [852, 852, 843, 852, 862];
  [[11,41],[11,41],[14,53],[11,41],[8,29]]
    .forEach((r, i) => { const yb = 388 - i * 16.2; add("D" + (25 + i), "D", dSx[i], yb - 14.5, 886 - dSx[i], 14.5, r[0], r[1]); });
  for (let i = 0; i < 11; i++) { const yb = 760 - i * 16.2; add("C" + (11 + i), "C", 713, yb - 14.5, 82, 14.5, 25, 97); }
  const cLx = [642.5, 642.5, 614, 614, 614, 614, 614];
  [[17,65],[17,65],[26,101],[26,101],[26,101],[21,81],[26,101]]
    .forEach((r, i) => { const yb = 760 - i * 16.1; add("C" + (i + 1), "C", cLx[i], yb - 14.5, (i === 5 ? 679 : 695) - cLx[i], 14.5, r[0], r[1]); });
  add("C8", "C", 655, 631, 40, 14.5, 13, 49);
  add("C9", "C", 664, 615, 31, 14.5, 10, 37);
  add("C10", "C", 675, 598.5, 20, 14.5, 6, 21);
  const bTop = [689, 692, 698, 704, 704, 713, 716, 723, 729, 735];
  [[21,81],[20,77],[18,69],[16,61],[16,61],[13,49],[12,45],[10,37],[8,29],[6,21]]
    .forEach((r, i) => add("B" + (i + 1), "B", 539 - i * 16.2, bTop[i], 15, 754 - bTop[i], r[0], r[1]));
  for (let i = 0; i < 6; i++) {
    add("A" + (7 + i), "A", 315 - i * 16.3, 763, 15, 36, 12, 45);
    add("A" + (1 + i), "A", 315 - i * 16.3, 818, 15, 37, 12, 45);
  }
  for (let i = 0; i < 9; i++) {
    const cx = 933.6 + i * 8.04, cy = 222.9 - i * 13.4, w = i === 8 ? 32 : 43;
    add("E" + (i + 1), "E", cx - w / 2, cy - 6, w, 12, i === 8 ? 10 : 14, i === 8 ? 37 : 53, { cx, cy, a: 31 });
  }
  return out;
})();
const YD_BLK = Object.fromEntries(YD_BLOCKS.map(b => [b.id, b]));
const ydKind = (b) => YD_REEFER.includes(b) ? "Có ổ cắm lạnh (giả định)" : b && b[0] === "E" ? "Depot" : "Tổng hợp";

const ydLine = (a, b) => ({ A: a, ang: Math.atan2(b.y - a.y, b.x - a.x), L: Math.hypot(b.x - a.x, b.y - a.y) });
const YD_QUAY_MAIN = ydLine({ x: 607, y: 622 }, { x: 905, y: 228 });
const YD_QUAY_BARGE = ydLine({ x: 307, y: 721 }, { x: 604, y: 621 });
const ydOnQuay = (q, t, off) => { const ux = Math.cos(q.ang), uy = Math.sin(q.ang); return { x: q.A.x + ux * t * q.L + uy * off, y: q.A.y + uy * t * q.L - ux * off }; };
const YD_BERTHS = [
  { id: "Cầu 1", q: YD_QUAY_MAIN, t: 0.21 }, { id: "Cầu 2", q: YD_QUAY_MAIN, t: 0.44 }, { id: "Cầu 3", q: YD_QUAY_MAIN, t: 0.66 }, { id: "Cầu 4", q: YD_QUAY_MAIN, t: 0.88 },
  { id: "SL 1", q: YD_QUAY_BARGE, t: 0.2 }, { id: "SL 2", q: YD_QUAY_BARGE, t: 0.5 }, { id: "SL 3", q: YD_QUAY_BARGE, t: 0.8 },
];
const ydDeg = (r) => r * 180 / Math.PI;

/* ---------- Vị trí & chỉ mục ô ----------
   Cont đặt vuông góc với line (chốt 17/12): mỗi row = 1 cont, đánh số liên tục 01, 02, 03… — 20' hay 40'/45' đều chiếm 1 row.
   ydLen = số row cont chiếm (luôn 1); ydSz = cỡ cont (1 = 20', 2 = 40'/45') dùng cho quy tắc chồng đúng cỡ và TEU.
   Dữ liệu cũ: cont 40' lưu pos.bay = ô đầu của cặp 01–02 → nay hiểu là row 01. */
const ydSz = (c) => (c.type || "").startsWith("4") ? 2 : 1;
const ydLen = (c) => 1;
const ydTeu = (c) => ydSz(c);
const ydIs45 = (c) => (c.type || "").startsWith("45");
const ydPad = (n) => String(n).padStart(2, "0");
const ydBayNo = (bay) => bay;
const ydLocStr = (p, c) => p ? `${p.b}-${ydPad(ydBayNo(p.bay, typeof c === "number" ? c : c ? ydLen(c) : 1))}-${p.tier}` : null;
/* Cont trùng chỗ (dữ liệu cũ xếp ở cột 2–4 gộp về 1 line): không đưa vào chỉ mục ô, hiện ở mục "Cần xếp lại" */
let YD_IDX = null, YD_LANESZ = null, YD_BTEU = null, YD_CONFLICT = new Map();
const ydInYard = () => Object.values(window.DD_CONT_REG || {}).filter(c => c.inPort && c.pos);
const ydReindex = () => {
  YD_IDX = new Map(); YD_LANESZ = new Map(); YD_BTEU = {}; YD_CONFLICT = new Map();
  /* cột 1 trước, rồi cột 2–4 (dữ liệu cũ) — cont đến sau mà trùng chỗ thì cần xếp lại */
  ydInYard().sort((a, b) => (a.pos.lane || 1) - (b.pos.lane || 1)).forEach(c => {
    const L = ydLen(c);
    const hit = Array.from({ length: L }, (_, k) => YD_IDX.get(`${c.pos.b}|${c.pos.bay + k}|${c.pos.tier}`)).find(Boolean);
    if (hit) { YD_CONFLICT.set(c.no, hit); return; }
    for (let k = 0; k < L; k++) YD_IDX.set(`${c.pos.b}|${c.pos.bay + k}|${c.pos.tier}`, c.no);
    const lk = c.pos.b; if (!YD_LANESZ.has(lk)) YD_LANESZ.set(lk, new Map()); YD_LANESZ.get(lk).set(c.no, ydSz(c) === 1 ? "20" : "40");
    YD_BTEU[c.pos.b] = (YD_BTEU[c.pos.b] || 0) + ydTeu(c);
    const loc = ydLocStr(c.pos, c); if (c.loc !== loc) c.loc = loc; /* chuẩn hoá vị trí: 1 row = 1 cont */
  });
  return YD_IDX;
};
/* Cảng đích của cont: lấy theo danh sách cont của job (cột "Cảng đích ICD"), không có thì theo sổ cont */
const ydDest = (c) => { const j = c.job && DD_JOBS.find(x => x.id === c.job); const jc = j && (j.conts || []).find(x => x.no === c.no); return (jc && jc.dest) || c.dest || ""; };
const ydNorm = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const ydAt = (b, bay, lane, tier) => (YD_IDX || ydReindex()).get(`${b}|${bay}|${tier}`); /* lane: giữ tham số cho tương thích, không dùng */
const ydConflict = (no) => (YD_IDX || ydReindex(), YD_CONFLICT.get(no) || null);

/* ---------- Quy tắc xếp bãi ----------
   Mỗi quy tắc có chế độ: "block" (không cho xếp) · "warn" (cảnh báo, vẫn cho xếp) · "off" (tắt).
   KHTH / TP chỉnh ở tab "Quy tắc xếp bãi"; lưu trong yard_rules/cfg. */
const YD_RULES = [
  { id: "size", code: "B1", name: "Chồng đúng cỡ 20' / 40'", desc: "Cùng row: 20' chỉ xếp lên 20', 40' chỉ xếp lên 40' — không xếp 20' lên 40' và ngược lại", def: "block" },
  { id: "s45", code: "B2", name: "45' chỉ chồng với 45'", desc: "Không xếp 45' lên 40' và ngược lại", def: "block" },
  { id: "fe", code: "B3", name: "Không xếp cont hàng lên cont rỗng", desc: "Cont nặng không đè lên cont nhẹ", def: "block" },
  { id: "frot", code: "B5", name: "Không đè lên Flat rack / Open top", desc: "Không xếp cont nào lên trên cont FR, OT", def: "block" },
  { id: "lanesz", code: "B6", name: "Mỗi line chỉ 1 cỡ cont", desc: "Line đã có cont 20' thì chỉ xếp 20', đã có 40'/45' thì chỉ xếp 40'/45' — tính mọi row, mọi tier của line. Gợi ý ưu tiên 20' ở các line ngoài cùng của khu, 40'/45' ở các line giữa", def: "block" },
  { id: "line", code: "C1", name: "Cùng ngăn cùng hãng tàu", desc: "Cảnh báo khi xếp lên cont khác hãng tàu; gợi ý ưu tiên line có cùng hãng", def: "warn" },
  { id: "group", code: "C2–C3", name: "Gom theo job / khách hàng", desc: "Cảnh báo khi xếp lên cont khác job; gợi ý ưu tiên line có cont cùng job, cùng khách hàng", def: "warn" },
  { id: "pick", code: "C4", name: "Không đè cont sắp lấy", desc: "Cảnh báo khi xếp lên cont (ở bất kỳ tier dưới) đang có lệnh luân chuyển hoặc lệnh hãng tàu lấy ra còn hiệu lực", def: "warn" },
  { id: "fill", code: "C5", name: "Lấp đầy line đang dở", desc: "Gợi ý ưu tiên line đang xếp dở thay vì mở line mới; cảnh báo khi line vượt ngưỡng đầy", def: "warn", num: true },
];
const YD_RULE_MODES = { block: "Chặn", warn: "Cảnh báo", off: "Tắt" };
const DD_YARD_RULES = DD_BOOT.docs.yard_rules || (DD_BOOT.docs.yard_rules = {});
const ydRuleCfg = () => DD_YARD_RULES.cfg || {};
const ydMode = (id) => (ydRuleCfg().modes || {})[id] || YD_RULES.find(r => r.id === id).def;
const ydFillPct = () => Number(ydRuleCfg().fillPct) || 85;
const ydOutOrder = (no) => {
  if (typeof DD_SHIP_ORDERS === "undefined" || typeof DD_SHIP_ORDER_TYPES === "undefined") return null;
  return DD_SHIP_ORDERS.find(o => (o.conts || []).includes(no) && (DD_SHIP_ORDER_TYPES[o.type] || {}).dir === "out" && !(o.validTo && ddD(o.validTo) < ddD(ddToday())));
};
/* Đánh giá quy tắc khi đặt cont c vào ô (b, bay, lane, tier) — giả định ô hợp lệ về mặt vật lý.
   Trả về [{ id, mode, msg }] các quy tắc bị vi phạm (bỏ quy tắc đang tắt). opts.audit: kiểm tra cont đang nằm sẵn ở ô đó. */
const ydRules = (c, b, bay, lane, tier, opts = {}) => {
  const out = [], L = ydLen(c), Z = ydSz(c), R = window.DD_CONT_REG || {};
  const add = (id, msg) => { const mode = ydMode(id); if (mode !== "off" && !out.some(x => x.id === id)) out.push({ id, mode, msg }); };
  const under = tier > 1 ? [...new Set(Array.from({ length: L }, (_, k) => ydAt(b, bay + k, lane, tier - 1)).filter(Boolean))].map(n => R[n]).filter(Boolean) : [];
  under.forEach(u => {
    if (ydSz(u) !== Z) add("size", Z === 1 ? "Không xếp 20' lên cont 40'/45'" : "Không xếp 40'/45' lên cont 20'");
    else if (Z === 2 && ydIs45(c) !== ydIs45(u)) add("s45", ydIs45(c) ? "Không xếp 45' lên cont 40'" : "Không xếp 40' lên cont 45'");
    if (c.fe !== "E" && u.fe === "E") add("fe", `Không xếp cont hàng lên cont rỗng ${tlContFmt(u.no)}`);
    if (/FR|OT/.test(u.type || "")) add("frot", `Không xếp đè lên cont ${u.type} ${tlContFmt(u.no)}`);
    if (c.line && u.line && c.line !== "—" && u.line !== "—" && c.line !== u.line) add("line", `Xếp lên cont hãng ${u.line} (cont này hãng ${c.line})`);
    if (c.job && u.job && c.job !== u.job) add("group", `Xếp lên cont khác job (${u.job})`);
  });
  if (!YD_LANESZ) ydReindex();
  { const sig = Z === 1 ? "20" : "40", m = YD_LANESZ.get(b), n = { 20: 0, 40: 0 };
    if (m) m.forEach((sz, no) => { if (no !== c.no) n[sz]++; });
    const other = sig === "20" ? "40" : "20";
    /* line trống hoặc cùng cỡ: được xếp; line đang trộn (dữ liệu cũ): chỉ nhận cỡ đang chiếm đa số, báo cont thuộc nhóm ít hơn */
    if (n[other] > n[sig]) add("lanesz", `Line ${b} đang xếp cont ${other === "20" ? "20'" : "40'/45'"} (${n[other]} cont)`); }
  if (ydMode("pick") !== "off") for (let t = tier - 1; t >= 1; t--) {
    const nos = [...new Set(Array.from({ length: L }, (_, k) => ydAt(b, bay + k, lane, t)).filter(Boolean))];
    const lcOf = (n) => typeof ydOpenLc === "function" ? ydOpenLc(n) : null;
    const hit = nos.find(n => lcOf(n) || ydOutOrder(n));
    if (hit) { const lc = lcOf(hit), so = ydOutOrder(hit); add("pick", `Đè lên ${tlContFmt(hit)} đang có ${lc ? `lệnh luân chuyển ${lc.id}` : `lệnh lấy ${so.id}`}`); break; }
  }
  if (!opts.audit && YD_BLK[b]) {
    const teu = ((YD_BTEU || {})[b] || 0) + (c.pos && c.pos.b === b ? 0 : ydTeu(c)), pct = Math.round(teu / YD_BLK[b].cap * 100);
    if (pct > ydFillPct()) add("fill", `Line ${b} sẽ đầy ${pct}% (ngưỡng ${ydFillPct()}%)`);
  }
  return out;
};

/* Kiểm tra xếp cont c vào ô (b, bay, lane, tier) — trả về lý do nếu không được xếp (vật lý + quy tắc "Chặn") */
const ydCheck = (c, b, bay, lane, tier) => {
  const blk = YD_BLK[b]; if (!blk) return "Line không tồn tại";
  const L = ydLen(c);
  if (bay < 1 || bay + L - 1 > blk.rows) return "Ngoài phạm vi line";
  if (tier > YD_TIERS) return `Vượt ${YD_TIERS} tier`;
  for (let k = 0; k < L; k++) {
    const o = ydAt(b, bay + k, lane, tier); if (o && o !== c.no) return "Ô đã có cont";
    if (tier > 1) { const u = ydAt(b, bay + k, lane, tier - 1); if (!u || u === c.no) return "Tier dưới chưa có cont đỡ"; }
  }
  const hard = ydRules(c, b, bay, lane, tier).find(r => r.mode === "block");
  return hard ? hard.msg : null;
};
/* Cảnh báo (quy tắc chế độ "Cảnh báo") khi xếp vào ô đã hợp lệ */
const ydWarn = (c, b, bay, lane, tier) => ydRules(c, b, bay, lane, tier).filter(r => r.mode === "warn").map(r => r.msg);
const ydBlocked = (c) => { if (!c.pos) return null; for (let k = 0; k < ydLen(c); k++) { const t = ydAt(c.pos.b, c.pos.bay + k, c.pos.lane, c.pos.tier + 1); if (t) return t; } return null; };
/* Tìm ô trống hợp lệ trong các block: ưu tiên ô không có cảnh báo; không có thì lấy ô hợp lệ đầu tiên (kèm warn) */
const ydFindSlot = (c, blocks, skip) => {
  let fb = null;
  for (const b of blocks) {
    const blk = YD_BLK[b]; if (!blk) continue;
    const lane = 1;
    for (let tier = 1; tier <= YD_TIERS; tier++) for (let bay = 1; bay <= blk.rows; bay++) {
      if (skip && skip.b === b && skip.bay === bay && skip.tier === tier) continue;
      if (ydCheck(c, b, bay, lane, tier)) continue;
      const warn = ydWarn(c, b, bay, lane, tier);
      if (!warn.length) return { b, bay, lane, tier, warn };
      if (!fb) fb = { b, bay, lane, tier, warn };
    }
  }
  return fb;
};
const ydFirstFree = (c, b) => ydFindSlot(c, [b]);
/* Độ "ở giữa" của line trong khu: 0 = line ngoài cùng (đầu/cuối khu), càng lớn càng vào giữa */
const YD_MID = (() => { const m = {}; Object.keys(YD_YARDS).forEach(y => { const ids = YD_BLOCKS.filter(b => b.yard === y).map(b => b.id).sort((a, b) => a.localeCompare(b, "en", { numeric: true })); ids.forEach((id, i) => { m[id] = Math.min(i, ids.length - 1 - i); }); }); return m; })();
const ydBlockTeu = (b) => ydInYard().filter(c => c.pos.b === b).reduce((s, c) => s + ydTeu(c), 0);

/* Gợi ý block: còn chỗ hợp lệ; ưu tiên cùng hãng tàu (C1), cùng job / khách hàng (C2–C3), block đang xếp dở (C5) */
const ydSuggest = (c, n = 3) => {
  const all = ydInYard(), fillOn = ydMode("fill") !== "off", lim = ydFillPct() / 100;
  return YD_BLOCKS.map(b => {
    const inB = all.filter(x => x.pos.b === b.id);
    const teu = inB.reduce((s, x) => s + ydTeu(x), 0), pct = teu / b.cap;
    const same = inB.filter(x => x.line === c.line).length, sameFe = inB.filter(x => x.fe === c.fe).length;
    const sameJob = c.job ? inB.filter(x => x.job === c.job).length : 0, sameCus = c.customer ? inB.filter(x => x.customer === c.customer).length : 0;
    const slot = ydFirstFree(c, b.id);
    let score = (ydMode("line") !== "off" ? same * 3 : same) + sameFe * 0.5 + (ydMode("group") !== "off" ? sameJob * 4 + sameCus * 2 : 0);
    score += fillOn ? (pct >= lim ? -80 : pct > 0 ? 20 + pct * 40 : 0) : -pct * 60;
    if (slot && slot.warn.length) score -= 30 * slot.warn.length;
    if (ydMode("lanesz") !== "off") { const mid = Math.min(YD_MID[b.id] || 0, 3); score += ydSz(c) === 1 ? -mid * 4 : mid * 4; }
    return { b: b.id, slot, pct, same, sameJob, score: slot ? score : -1e9 };
  }).filter(x => x.slot).sort((a, b) => b.score - a.score).slice(0, n);
};

/* Ghi vị trí mới. Trả về các cảnh báo đã bỏ qua (được lưu kèm lịch sử di chuyển). */
const ydPlace = (c, pos, by, note) => {
  const from = c.pos ? ydLocStr(c.pos, c) : "Chờ xếp bãi";
  const warn = ydWarn(c, pos.b, pos.bay, pos.lane, pos.tier);
  c.pos = { b: pos.b, bay: pos.bay, lane: 1, tier: pos.tier }; c.loc = ydLocStr(c.pos, c);
  c.moves = c.moves || []; c.moves.unshift({ at: ddNow(), by, from, to: c.loc, note: note || null, ...(warn.length ? { warn } : {}) });
  if (c.job) ddJobLog(c.job, `${from === "Chờ xếp bãi" ? "Hạ bãi" : "Đảo chuyển"} ${tlContFmt(c.no)} → ${c.loc}${note ? ` · ${note}` : ""}${warn.length ? ` · bỏ qua cảnh báo: ${warn.join("; ")}` : ""}`, by);
  ydReindex();
  return warn;
};
/* Khoá cont (chốt 17/12): cont đang khoá không cho đảo chuyển / luân chuyển (sơ đồ, App Tally) đến khi KHTH/TP mở khoá.
   c.lock = { by, at, note }; khoá / mở khoá ghi vào lịch sử di chuyển + nhật ký job. */
const ydLockTxt = (c) => c && c.lock ? `Cont đang khoá${c.lock.note ? ` (${c.lock.note})` : ""} — KHTH/TP mở khoá mới chuyển được` : null;
const ydSetLock = (c, on, by, note) => {
  const at = ddNow(), loc = c.loc || "Chờ xếp bãi";
  if (on) c.lock = { by, at, ...(note ? { note } : {}) }; else delete c.lock;
  c.moves = c.moves || []; c.moves.unshift({ at, by, from: loc, to: loc, note: on ? `Khoá cont${note ? ` · ${note}` : ""}` : "Mở khoá cont" });
  if (c.job) ddJobLog(c.job, `${on ? "Khoá" : "Mở khoá"} cont ${tlContFmt(c.no)} tại ${loc}${on && note ? ` · ${note}` : ""}`, by);
};
/* Xác nhận cảnh báo trước khi xếp (trả về true nếu được xếp) */
const ydConfirmWarn = (c, pos) => { const w = ydWarn(c, pos.b, pos.bay, pos.lane, pos.tier); return !w.length || window.confirm(`Cảnh báo quy tắc xếp bãi:\n• ${w.join("\n• ")}\n\nVẫn xếp ${tlContFmt(c.no)} vào ${ydLocStr(pos, c)}?`); };
/* Cont đang nằm sai quy tắc (kiểm tra lại theo cấu hình hiện tại) */
const ydAudit = () => { ydReindex(); return ydInYard().filter(c => !YD_CONFLICT.has(c.no)).map(c => ({ c, v: ydRules(c, c.pos.b, c.pos.bay, c.pos.lane, c.pos.tier, { audit: true }) })).filter(x => x.v.length); };

/* ---------- Sơ đồ ---------- */
const ydHeat = (pct) => pct <= 0 ? "#E6ECF2" : pct < 0.4 ? "#BFE3D0" : pct < 0.65 ? "#7CC8A4" : pct < 0.85 ? "#F2C063" : "#E5735C";
/* Khung nhìn theo khu (zoom) */
const ydZoneBox = (k) => {
  if (!k) return "185 60 890 840";
  const bs = YD_BLOCKS.filter(b => b.yard === k).map(b => b.rot ? { x: b.rot.cx - 25, y: b.rot.cy - 25, w: 50, h: 50 } : b);
  const x0 = Math.min(...bs.map(b => b.x)) - 30, y0 = Math.min(...bs.map(b => b.y)) - 30, x1 = Math.max(...bs.map(b => b.x + b.w)) + 30, y1 = Math.max(...bs.map(b => b.y + b.h)) + 30;
  const w = Math.max(x1 - x0, 200), h = Math.max(y1 - y0, 200); return `${x0} ${y0} ${w} ${h}`;
};
/* Mặt bằng khu (khi đã chọn khu): mỗi line chia thành các ô row đứng — cont đặt vuông góc với line —
   tô đậm theo số tier đang có ở row đó (0 = trống, 5 = đầy). */
const YD_TIER_COL = ["#F8FAFC", "#BAE6FD", "#7DD3FC", "#38BDF8", "#0284C7", "#075985"];
const ydRowTiers = (b, bay) => { let n = 0; for (let t = 1; t <= YD_TIERS; t++) if (ydAt(b, bay, 1, t)) n = t; return n; };
const ydRowCells = (b, x, y) => {
  const vertical = b.h > b.w * 1.4, len = vertical ? b.h : b.w, thick = vertical ? b.w : b.h, step = len / b.rows, gap = Math.min(step * 0.18, 0.6);
  return Array.from({ length: b.rows }, (_, i) => { const n = ydRowTiers(b.id, i + 1), p = i * step + gap / 2, w = step - gap;
    return <rect key={i} x={vertical ? x + 0.6 : x + p} y={vertical ? y + p : y + 0.6} width={vertical ? thick - 1.2 : w} height={vertical ? w : thick - 1.2} fill={YD_TIER_COL[n]} stroke="#94A3B8" strokeWidth={0.15} style={{ pointerEvents: "none" }}><title>{`${b.id}-${ydPad(i + 1)} · ${n ? `${n}/${YD_TIERS} tier` : "trống"}`}</title></rect>; });
};
function YdMap({ stats, pick, onPick, focus, hl, view }) {
  const ql = (q, w) => (
    <g transform={`translate(${q.A.x} ${q.A.y}) rotate(${ydDeg(q.ang)})`}><rect x={-4} y={-3} width={q.L + 8} height={w} fill="#C9D3DD" /><line x1={-4} y1={-3} x2={q.L + 4} y2={-3} stroke="#0E7490" strokeWidth={1.2} opacity={0.5} /></g>
  );
  const bld = (x, y, w, h, l, s) => (<g><rect x={x} y={y} width={w} height={h} rx={5} fill="#DCE3EA" stroke="#B4C0CC" /><text x={x + w / 2} y={y + h / 2 + 2} className="yd-z" textAnchor="middle">{l}</text>{s && <text x={x + w / 2} y={y + h / 2 + 14} className="yd-m" textAnchor="middle">{s}</text>}</g>);
  return (
    <svg viewBox={ydZoneBox(view)} preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: 620, display: "block", background: "#D7E7F2" }} role="img" aria-label="Sơ đồ bãi container VNL">
      <style>{`.yd-z{font:700 10px Manrope,system-ui,sans-serif;fill:#3E4C5A;letter-spacing:.04em}.yd-m{font:500 7.5px Manrope,system-ui,sans-serif;fill:#5B6878}.yd-b{font:700 5.6px 'Geist Mono',ui-monospace,monospace;fill:#22313F;pointer-events:none}.yd-blk{cursor:pointer}.yd-blk:hover rect.f{stroke:#0F172A;stroke-width:.9}@keyframes ydp{0%{opacity:1}50%{opacity:.25}100%{opacity:1}}.yd-pulse{animation:ydp 1s infinite}`}</style>
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M150,${120 + i * 48} q 120 -20 240 0 t 240 0`} stroke="#BFD6E6" strokeWidth={0.7} fill="none" />)}
      <polygon points="200,758 307,721 604,621 607,622 905,228 1003,92 1012,98 1010,560 1000,890 200,890" fill="#F1F3EE" stroke="#C9CFC4" />
      <polygon points="200,890 1014,890 1014,1200 200,1200" fill="#F1F3EE" />
      <rect x={1014} y={-300} width={46} height={1500} fill="#E3E6E9" /><rect x={1060} y={-300} width={440} height={1500} fill="#F1F3EE" />
      <text x={1052} y={720} className="yd-z" transform="rotate(-90 1052 720)" style={{ fontSize: 11 }}>TỈNH LỘ 965</text>
      <g fill="#E3E6E9"><rect x={740} y={546} width={272} height={28} /><rect x={205} y={864} width={800} height={22} /><rect x={338} y={755} width={18} height={120} /><rect x={600} y={762} width={400} height={14} /><rect x={982} y={540} width={22} height={340} /></g>
      <text x={780} y={565} className="yd-m">Đường C2</text><text x={430} y={880} className="yd-m">Đường C1</text>
      {ql(YD_QUAY_MAIN, 14)}{ql(YD_QUAY_BARGE, 12)}
      {YD_BERTHS.map(bt => { const m = ydOnQuay(bt.q, bt.t, -10); return <text key={bt.id} x={m.x} y={m.y} className="yd-m" textAnchor="middle" transform={`rotate(${ydDeg(bt.q.ang)} ${m.x} ${m.y})`}>{bt.id}</text>; })}
      {bld(357, 778, 208, 84, "KHO SỐ 2", "10.140 m²")}{bld(595, 782, 335, 84, "KHO SỐ 1", "17.225 m²")}
      <rect x={946} y={780} width={34} height={74} rx={2} fill="#DCE3EA" stroke="#B4C0CC" /><text x={963} y={822} className="yd-m" textAnchor="middle" transform="rotate(-90 963 822)">Văn phòng</text>
      <text x={955} y={543} className="yd-m" textAnchor="middle">Cổng Đường C2</text><text x={990} y={900} className="yd-m" textAnchor="end">Cổng Đường C1</text>
      {[["KHU D · BÃI 4", 820, 288], ["KHU C · BÃI 3", 615, 578], ["KHU B · BÃI 2", 415, 684], ["KHU A · BÃI 1", 232, 757], ["KHU E · DEPOT", 880, 140]].map(z => <text key={z[0]} x={z[1]} y={z[2]} className="yd-z">{z[0]}</text>)}
      {YD_BLOCKS.map(b => {
        let x = b.x, y = b.y, tf; if (b.rot) { tf = `translate(${b.rot.cx} ${b.rot.cy}) rotate(${b.rot.a})`; x = -b.w / 2; y = -b.h / 2; }
        const st = stats[b.id] || { pct: 0, hit: 0 };
        const fill = hl ? (st.hit ? `rgba(14,116,144,${0.35 + Math.min(0.6, st.hit / 12)})` : "#E6ECF2") : ydHeat(st.pct);
        const vertical = b.h > b.w * 1.4, sel = pick === b.id, foc = focus === b.id;
        return (
          <g key={b.id} className="yd-blk" onClick={() => onPick(b.id)}><g transform={tf}>
            <rect className="f" x={x} y={y} width={b.w} height={b.h} rx={0.8} fill={fill} stroke={sel ? "#0F172A" : YD_REEFER.includes(b.id) ? "#2563EB" : "none"} strokeWidth={sel ? 1.6 : 0.8} strokeDasharray={YD_REEFER.includes(b.id) && !sel ? "2 1.4" : undefined} />
            {foc && <rect className="yd-pulse" x={x - 2} y={y - 2} width={b.w + 4} height={b.h + 4} fill="none" stroke="#DC2626" strokeWidth={1.8} rx={2} />}
            {view && !hl && ydRowCells(b, x, y)}
            <text className="yd-b" textAnchor="middle" x={x + b.w / 2} y={y + b.h / 2 + 2} transform={vertical ? `rotate(-90 ${x + b.w / 2} ${y + b.h / 2})` : undefined}>{b.id}</text>
          </g></g>);
      })}
    </svg>
  );
}

/* ---------- Mặt cắt line: row (ngang) × tier (đứng, tier 5 trên cùng) ---------- */
const YD_LINE_COL = { Maersk: "#3B82F6", ONE: "#EC4899", "CMA CGM": "#1E3A8A", "Wan Hai": "#F97316", Evergreen: "#16A34A", COSCO: "#0EA5E9", MSC: "#A16207", "Yang Ming": "#7C3AED" };
function YdBayView({ b, sel, onCont, placing, onSlot, hlFn, picked }) {
  const blk = YD_BLK[b]; ydReindex();
  const cell = 30; /* 1 row = 1 cont; hiển thị như cũ (chốt 17/12): row có cont 40'/45' rộng 2 ô, 20' rộng 1 ô */
  const R = window.DD_CONT_REG || {}, lsz = (YD_LANESZ || new Map()).get(b), n40 = lsz ? [...lsz.values()].filter(v => v === "40").length : 0, n20 = lsz ? lsz.size - n40 : 0;
  const wide = Array.from({ length: blk.rows }, (_, i) => { let w = null; for (let t = 1; t <= YD_TIERS; t++) { const no = ydAt(b, i + 1, 1, t); if (no && R[no]) { w = ydSz(R[no]) === 2; break; } } return w ?? (n40 > n20); });
  const cols = wide.map(w => `${w ? cell * 2 + 2 : cell}px`).join(" ");
  const pickSlot = (pos) => { if (ydConfirmWarn(placing, pos)) onSlot(pos); };
  return (
    <div>
      <div className="muted" style={{ fontSize: 11.5, marginBottom: 6 }}>Mặt cắt line {b}: row 01–{ydPad(blk.rows)} (ngang) × tier 1–{YD_TIERS} (tier {YD_TIERS} trên cùng)</div>
      <div style={{ overflowX: "auto", paddingBottom: 6 }}>
        <div style={{ display: "grid", gridTemplateColumns: `28px ${cols}`, gap: 2, width: "max-content" }}>
          <div className="mono muted" style={{ gridColumn: 1, gridRow: 1, fontSize: 9.5 }}>Row</div>{Array.from({ length: blk.rows }, (_, i) => <React.Fragment key={i}>
            <div className="mono muted" style={{ gridColumn: i + 2, gridRow: 1, fontSize: 9.5, textAlign: "center" }} title={`Row ${ydPad(i + 1)}`}>{ydPad(i + 1)}</div>
          </React.Fragment>)}
          {Array.from({ length: YD_TIERS }, (_, i) => YD_TIERS - i).map(tier => { const lane = 1, gr = YD_TIERS - tier + 2; return (
            <React.Fragment key={tier}>
              <div className="mono muted" style={{ gridColumn: 1, gridRow: gr, fontSize: 10, alignSelf: "center" }} title={`Tier ${tier}`}>T{tier}</div>
              {Array.from({ length: blk.rows }, (_, bi) => bi + 1).map(bay => {
                const no = ydAt(b, bay, lane, tier); const c = no && DD_CONT_REG[no];
                const L = c ? ydSz(c) : 1, is45 = c && (c.type || "").startsWith("45");
                const why = placing && !no ? ydCheck(placing, b, bay, lane, tier) : "x";
                const ok = placing && !no && !why;
                const warn = ok ? ydWarn(placing, b, bay, lane, tier) : [];
                const isSel = c && sel === c.no, isPick = c && picked && picked.has(c.no);
                const bg = c ? (YD_LINE_COL[c.line] || "#64748B") : ok ? (warn.length ? "#FDE68A" : "#BBF7D0") : "#F1F5F9";
                const dim = c && hlFn && !hlFn(c);
                return (
                  <div key={bay} title={c ? `${c.lock ? "🔒 ĐANG KHOÁ · " : ""}${tlContFmt(c.no)} · ${c.type} · ${c.fe === "F" ? "Hàng" : "Rỗng"} · ${c.line} · ${ydLocStr(c.pos, c)}` : ok ? `Chọn ô ${ydLocStr({ b, bay, lane, tier }, placing)}${warn.length ? `\nCảnh báo: ${warn.join("; ")}` : ""}` : placing ? why : `${b}-${ydPad(bay)}-${lane}-${tier} · trống`}
                    onClick={() => c ? onCont(c.no) : ok && pickSlot({ b, bay, lane, tier })}
                    style={{ gridColumn: bay + 1, gridRow: gr, height: cell, borderRadius: 3, background: bg, opacity: dim ? 0.25 : 1, cursor: c || ok ? "pointer" : "default", boxSizing: "border-box", border: is45 ? "2px dashed rgba(255,255,255,.9)" : undefined,
                      outline: isPick ? "3px solid #F59E0B" : isSel ? "2px solid #DC2626" : ok ? `1px dashed ${warn.length ? "#B45309" : "#16A34A"}` : "none", outlineOffset: -1,
                      color: "#fff", fontSize: 8.5, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Geist Mono',monospace" }}>
                    {c ? <>{isPick ? "✓" : ""}{c.lock ? "🔒" : ""}{L === 2 ? <>{is45 ? "45" : "40"}{c.fe === "E" ? "E" : ""}<span style={{ fontWeight: 500, opacity: .85, marginLeft: 3 }}>{c.no.slice(-3)}</span></> : <span style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.05 }}><span>20{c.fe === "E" ? "E" : ""}</span><span style={{ fontWeight: 500, opacity: .85, fontSize: 7.5 }}>{c.no.slice(-3)}</span></span>}</> : ""}
                  </div>);
              })}
            </React.Fragment>); })}
        </div>
      </div>
      <div className="row" style={{ gap: 10, flexWrap: "wrap", marginTop: 6, fontSize: 11 }}>
        {Object.entries(YD_LINE_COL).map(([l, col]) => <span key={l} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><i style={{ width: 9, height: 9, borderRadius: 2, background: col, display: "inline-block" }}></i>{l}</span>)}
        {placing && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><i style={{ width: 9, height: 9, borderRadius: 2, background: "#BBF7D0", border: "1px dashed #16A34A", display: "inline-block" }}></i>Ô hợp lệ</span>}
        {placing && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><i style={{ width: 9, height: 9, borderRadius: 2, background: "#FDE68A", border: "1px dashed #B45309", display: "inline-block" }}></i>Được xếp nhưng có cảnh báo</span>}
        <span className="muted" style={{ marginLeft: "auto" }}>Vị trí đọc Line-Row-Tier (VD {b}-01-1) · 1 row = 1 cont · cont 20' 1 ô, 40'/45' 2 ô · 45' viền nét đứt · chữ E = rỗng · số nhỏ = 3 số cuối cont</span>
      </div>
    </div>
  );
}

/* ---------- Màn Bãi container ---------- */
const DdYardMapScreen = ({ go }) => {
  const [, force] = React.useState(0);
  const refresh = () => force(n => n + 1);
  const [toast, flash] = useKdToast();
  const [tab, setTab] = React.useState("map");
  const [pick, setPick] = React.useState("C3");
  const [tier, setTier] = React.useState(1);
  const [sel, setSel] = React.useState(null);
  const [placing, setPlacing] = React.useState(null);
  const [vas, setVas] = React.useState(true);
  const [q, setQ] = React.useState("");
  const [focus, setFocus] = React.useState(null);
  const [view, setView] = React.useState("");
  const [f, setF] = React.useState({ line: "", customer: "", fe: "", kind: "", dwell: 0, job: "", dest: "", nos: null, nosTxt: "" });
  const [qOpen, setQOpen] = React.useState(false);
  const [hist, setHist] = React.useState(null);   /* số cont đang xem lịch sử */
  const [moving, setMoving] = React.useState(null); /* { conts, done } — luân chuyển nhiều cont */
  const [multi, setMulti] = React.useState(false);   /* chọn nhiều cont trên sơ đồ (qua nhiều line) */
  const [picks, setPicks] = React.useState([]);
  ydReindex();
  const inYard = ydInYard();
  const pending = Object.values(DD_CONT_REG).filter(c => c.inPort && !c.pos);
  const hlOn = f.line || f.customer || f.fe || f.kind || f.dwell || f.job || f.dest || f.nos;
  const hlFn = hlOn ? (c) => (!f.line || c.line === f.line) && (!f.customer || c.customer === f.customer) && (!f.fe || c.fe === f.fe) && (!f.kind || (f.kind === "rf" ? c.type.includes("RF") : !c.type.includes("RF"))) && (!f.dwell || ddDwell(c.gateInAt) >= f.dwell) && (!f.job || c.job === f.job) && (!f.nos || f.nos.has(c.no)) && (!f.dest || ydDest(c) === f.dest) : null;
  const stats = {}; YD_BLOCKS.forEach(b => stats[b.id] = { teu: 0, n: 0, hit: 0 });
  inYard.forEach(c => { const s = stats[c.pos.b]; if (!s) return; s.teu += ydTeu(c); s.n++; if (hlFn && hlFn(c)) s.hit++; });
  YD_BLOCKS.forEach(b => stats[b.id].pct = stats[b.id].teu / b.cap);
  const zone = Object.entries(YD_YARDS).map(([k, y]) => { const teu = YD_BLOCKS.filter(b => b.yard === k).reduce((s, b) => s + stats[b.id].teu, 0); return { k, ...y, teu, pct: teu / y.cap }; });
  const totTeu = zone.reduce((s, z) => s + z.teu, 0), totCap = zone.reduce((s, z) => s + z.cap, 0);
  const long10 = inYard.filter(c => ddDwell(c.gateInAt) >= 10).length;
  const lines = [...new Set(inYard.map(c => c.line))].sort();
  const jobs = DD_JOBS.filter(j => j.kind === "cont");
  const selC = sel && DD_CONT_REG[sel];

  /* Tìm theo số cont, mã booking, tên khách hàng (không dấu, không phân biệt hoa thường) */
  const qHits = React.useMemo(() => {
    const raw = q.trim(); if (raw.length < 3) return [];
    const k = raw.toUpperCase().replace(/[\s.-]/g, ""), nk = ydNorm(raw);
    return Object.values(DD_CONT_REG).filter(c => c.inPort).map(c => {
      const jc = ydJobCont(c), bk = jc.booking || c.booking || "", cu = c.customer ? ddCus(c.customer) : null;
      const by = c.no.includes(k) ? "cont" : bk && String(bk).toUpperCase().replace(/[\s.-]/g, "").includes(k) ? "booking" : cu && (ydNorm(cu.name).includes(nk) || ydNorm(cu.shortName || "").includes(nk)) ? "khách hàng" : null;
      return by && { c, by, bk };
    }).filter(Boolean).sort((a, b) => !!b.c.pos - !!a.c.pos || a.c.no.localeCompare(b.c.no));
  }, [q, sel, placing]);
  const find = () => {
    if (qHits.length > 1) return setQOpen(true);
    const c = qHits[0] && qHits[0].c;
    if (!c) return flash("Không tìm thấy cont đang ở cảng theo số cont / booking / khách hàng");
    setQOpen(false);
    if (!c.pos) { setTab("pending"); setSel(c.no); return flash("Cont đang chờ xếp bãi"); }
    setTab("map"); setPick(c.pos.b); setTier(c.pos.tier); setSel(c.no); setFocus(c.pos.b); setView(YD_BLK[c.pos.b].yard); setTimeout(() => setFocus(null), 4000);
  };
  const locate = (c) => { if (!c || !c.pos) return; setTab("map"); setPick(c.pos.b); setTier(c.pos.tier); setSel(c.no); setFocus(c.pos.b); setView(YD_BLK[c.pos.b].yard); setTimeout(() => setFocus(null), 4000); };
  const openLc = DD_YARD_MOVES.filter(l => l.status === "open").length;
  const hlTxt = [f.line && `hãng ${f.line}`, f.customer && `KH ${ddCusShort(f.customer)}`, f.fe && (f.fe === "F" ? "hàng" : "rỗng"), f.kind && (f.kind === "rf" ? "cont lạnh" : "cont khô"), f.dwell && `lưu ≥ ${f.dwell} ngày`, f.job, f.nos && `tìm "${f.nosTxt}"`].filter(Boolean).join(" · ");
  const exportMap = (blocks, name) => ydExportMap({ blocks, name, hlFn, filterTxt: hlTxt }).then(r => flash(`Đã xuất sơ đồ ${name}: ${r.conts} cont · ${r.sheets} sheet`), e => flash(e.message || "Không xuất được"));
  const startPlace = (c, b) => { if (c.lock) return flash(ydLockTxt(c)); setMulti(false); setPlacing(c); setSel(c.no); const s = ydSuggest(c, 1)[0]; const blk = b || (s && s.b); if (blk) { setPick(blk); setView(YD_BLK[blk].yard); setTier((ydFirstFree(c, blk) || { tier: 1 }).tier); } setTab("map"); };
  const doPlace = (pos) => {
    const c = placing; const moving = !!c.pos;
    const warn = ydPlace(c, pos, DD_ME.id, moving ? "Đảo chuyển" : "Hạ bãi");
    if (moving && vas && c.customer) { const ct = ddActiveContracts(c.customer)[0]; DD_VAS.unshift({ id: ddNewId("DV"), no: c.no, customer: c.customer, type: "Xếp dỡ / đảo chuyển", qty: 1, unit: "lượt", at: ddNow(), by: DD_ME.id, contract: ct ? ct.id : null }); }
    setPlacing(null); setTier(pos.tier); refresh(); flash(`${tlContFmt(c.no)} → ${c.loc}${moving && vas && c.customer ? " · đã ghi dịch vụ đảo chuyển" : ""}${warn.length ? ` · đã ghi nhận ${warn.length} cảnh báo` : ""}`);
  };

  const Kpi = ({ l, v, d, c }) => <div className="card" style={{ padding: "10px 14px" }}><div className="muted" style={{ fontSize: 11.5 }}>{l}</div><div style={{ fontSize: 20, fontWeight: 700, color: c }}>{v}</div><div className="muted" style={{ fontSize: 11 }}>{d}</div></div>;
  const blk = YD_BLK[pick];
  const pickSet = new Set(picks);
  const pickConts = picks.map(no => DD_CONT_REG[no]).filter(c => c && c.inPort && c.pos);
  const togPick = (no) => setPicks(p => p.includes(no) ? p.filter(x => x !== no) : [...p, no]);
  const tierConts = blk ? inYard.filter(c => c.pos.b === blk.id && !YD_CONFLICT.has(c.no)) : [];
  const conflicts = inYard.filter(c => ydConflict(c.no));
  const exportPicks = () => ydExportList(pickConts, "", "Cont_chon_tren_so_do").then(() => flash(`Đã xuất ${pickConts.length} cont ra Excel (theo mẫu tạo job)`), e => flash(e.message || "Không xuất được"));

  return (
    <div className="page" style={{ maxWidth: 1560 }}>
      <div className="page-head">
        <div><h1 style={{ display: "flex", alignItems: "center", gap: 10 }}><Icon name="grid" size={20}/>Bãi container</h1><div className="sub">Sơ đồ bãi ICD VNL theo bản vẽ MB BÃI ICD 25.09.2026 · danh sách cont, lịch sử di chuyển, luân chuyển cont, báo cáo tồn bãi · hệ thống là nơi ghi vị trí chính</div></div>
        <div className="actions">
          <div style={{ position: "relative" }}>
            <div className="search" style={{ margin: 0, width: 300 }}><Icon name="search" size={14} className="muted"/><input value={q} onChange={e => { setQ(e.target.value); setQOpen(true); }} onFocus={() => setQOpen(true)} onKeyDown={e => { if (e.key === "Enter") find(); if (e.key === "Escape") setQOpen(false); }} placeholder="Số cont / booking / khách hàng (≥ 3 ký tự)" /></div>
            {qOpen && q.trim().length >= 3 && (
              <div className="card" style={{ position: "absolute", top: "calc(100% + 4px)", right: 0, width: 460, maxHeight: 380, overflowY: "auto", zIndex: 20, padding: 6, boxShadow: "0 8px 24px rgba(15,23,42,.18)" }}>
                <div className="row" style={{ gap: 8, alignItems: "center", padding: "4px 6px 6px", fontSize: 12 }}>
                  <b>{qHits.length} cont khớp</b><span className="muted">(đang ở cảng)</span>
                  {qHits.some(h => h.c.pos) && <button className="btn btn-sm" style={{ marginLeft: "auto" }} onClick={() => { setF(s => ({ ...s, nos: new Set(qHits.map(h => h.c.no)), nosTxt: q.trim() })); setTab("map"); setQOpen(false); }}>Làm nổi bật tất cả</button>}
                  <button className="btn btn-sm ghost" style={{ marginLeft: qHits.some(h => h.c.pos) ? 0 : "auto" }} onClick={() => setQOpen(false)}>✕</button>
                </div>
                {qHits.length === 0 && <div className="muted" style={{ padding: 10, fontSize: 12.5 }}>Không có cont khớp số cont, booking hoặc tên khách hàng</div>}
                {qHits.slice(0, 50).map(({ c, by, bk }) => (
                  <div key={c.no} onClick={() => { setQOpen(false); locate(c); if (!c.pos) { setTab("pending"); setSel(c.no); } }} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 2, padding: "6px 8px", borderRadius: 6, cursor: "pointer", fontSize: 12.5, borderTop: "1px solid var(--line)" }} onMouseEnter={e => e.currentTarget.style.background = "var(--bg-sunken)"} onMouseLeave={e => e.currentTarget.style.background = ""}>
                    <b className="mono">{c.lock ? "🔒 " : ""}{tlContFmt(c.no)}</b>
                    <b className="mono" style={{ color: c.pos ? "#0E7490" : "var(--st-warning)", textAlign: "right" }}>{c.pos ? c.loc : "Chờ xếp bãi"}</b>
                    <span className="muted" style={{ fontSize: 11.5 }}>{c.customer ? ddCusShort(c.customer) : "—"} · booking {bk || "—"} · {c.type}</span>
                    <span className="muted" style={{ fontSize: 11, textAlign: "right" }}>khớp {by}</span>
                  </div>))}
                {qHits.length > 50 && <div className="muted" style={{ padding: 8, fontSize: 12 }}>+{qHits.length - 50} cont — bấm "Làm nổi bật tất cả" để xem trên sơ đồ</div>}
              </div>)}
          </div>
          <button className="btn" onClick={find}>Tìm</button>
          <button className="btn" title="Tra lịch sử cả cont đã ra khỏi cảng" onClick={() => { const k = q.toUpperCase().replace(/[s.-]/g, ""); const no = k.length >= 4 && (Object.keys(DD_CONT_REG).find(n => n === k) || Object.keys(DD_CONT_REG).find(n => n.includes(k)) || (DD_GATE_LOG.find(g => g.no.includes(k)) || {}).no); no ? setHist(no) : flash("Không tìm thấy cont trong dữ liệu"); }}>Lịch sử</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr repeat(5, 1fr) 1fr", gap: 10, marginBottom: 14 }}>
        <Kpi l="Toàn bãi" v={`${Math.round(totTeu / totCap * 100)}%`} d={`${ddNum(totTeu)} / ${ddNum(totCap)} TEU · ${ddNum(inYard.length)} cont`} />
        {zone.map(z => <Kpi key={z.k} l={`${z.zone} · ${z.name}`} v={`${Math.round(z.pct * 100)}%`} d={`${ddNum(z.teu)} / ${ddNum(z.cap)} TEU`} c={z.pct > 0.85 ? "var(--st-danger)" : z.pct > 0.65 ? "var(--st-warning)" : undefined} />)}
        <Kpi l="Chờ xếp bãi · lưu ≥10 ngày" v={`${pending.length} · ${long10}`} d="cont" c={pending.length ? "var(--st-warning)" : undefined} />
      </div>

      {conflicts.length > 0 && !placing && (
        <div style={{ padding: "10px 14px", borderRadius: "var(--r-sm)", background: "#FEF2F2", border: "1px solid #FECACA", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 12, fontSize: 13 }}>
          <b style={{ color: "#B91C1C" }}>{conflicts.length} cont cần xếp lại</b>
          <span className="muted">— vị trí cũ ở cột 2–4, gộp về 1 line thì trùng chỗ với cont khác:</span>
          {conflicts.slice(0, 12).map(c => <button key={c.no} className="btn btn-sm" title={`Vị trí cũ ${c.loc} · trùng với ${tlContFmt(ydConflict(c.no))}`} onClick={() => startPlace(c)}>{tlContFmt(c.no)} · {c.loc}</button>)}
          {conflicts.length > 12 && <span className="muted">+{conflicts.length - 12} cont</span>}
        </div>
      )}
      {placing && (
        <div style={{ padding: "10px 14px", borderRadius: "var(--r-sm)", background: "#ECFDF5", border: "1px solid #A7F3D0", display: "flex", gap: 12, alignItems: "center", marginBottom: 12, fontSize: 13 }}>
          <b>{placing.pos ? "Đảo chuyển" : "Hạ bãi"} {tlContFmt(placing.no)}</b><span className="muted">{placing.type} · {placing.fe === "F" ? "Hàng" : "Rỗng"} · {placing.line}</span>
          <span>Gợi ý: {ydSuggest(placing).map(s => <button key={s.b} className={`btn btn-sm ${pick === s.b ? "primary" : ""}`} style={{ marginLeft: 4 }} onClick={() => { setPick(s.b); setTier(s.slot.tier); }}>{s.b} · {Math.round(s.pct * 100)}%{s.same ? ` · ${s.same} cont ${placing.line}` : ""}</button>)}</span>
          <span className="muted">→ chọn ô xanh ở mặt cắt bên phải, hoặc bấm line khác trên sơ đồ</span>
          {placing.pos && <label style={{ display: "flex", gap: 5, alignItems: "center", marginLeft: "auto" }}><input type="checkbox" checked={vas} onChange={e => setVas(e.target.checked)} />Ghi dịch vụ đảo chuyển cho KH</label>}
          <button className="btn btn-sm ghost" style={{ marginLeft: placing.pos ? 0 : "auto" }} onClick={() => setPlacing(null)}>Huỷ</button>
        </div>
      )}

      <div className="card">
        <DdTabs tab={tab} setTab={setTab} tabs={[["map", "Sơ đồ bãi", YD_BLOCKS.length], ["list", "Danh sách cont", inYard.length + pending.length], ["pending", "Chờ xếp bãi", pending.length], ["lc", "Lệnh luân chuyển", openLc], ["report", "Báo cáo tồn bãi", null], ["rules", "Quy tắc xếp bãi", null], ["vas", "Dịch vụ cộng thêm", DD_VAS.length]]} />
        {tab === "list" && <DdYardList flash={flash} onLocate={locate} onHistory={setHist} onMove={(conts, done) => setMoving({ conts, done })} />}
        {tab === "lc" && <DdYardLcList flash={flash} refresh={refresh} onHistory={setHist} />}
        {tab === "report" && <DdYardReport flash={flash} onHistory={setHist} />}
        {tab === "rules" && <DdYardRules flash={flash} refresh={refresh} onLocate={locate} />}
        {tab === "map" && (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 470px", minHeight: 640 }}>
            <div style={{ borderRight: "1px solid var(--line)", display: "flex", flexDirection: "column" }}>
              <div className="row" style={{ gap: 8, padding: "10px 12px", flexWrap: "wrap", borderBottom: "1px solid var(--line)" }}>
                <span className="muted" style={{ fontSize: 12 }}>Làm nổi bật:</span>
                <select className="select" style={{ height: 30, fontSize: 12, width: 120 }} value={f.line} onChange={e => setF(s => ({ ...s, line: e.target.value }))}><option value="">Hãng tàu</option>{lines.map(l => <option key={l}>{l}</option>)}</select>
                <select className="select" style={{ height: 30, fontSize: 12, width: 150 }} value={f.customer} onChange={e => setF(s => ({ ...s, customer: e.target.value }))}><option value="">Khách hàng</option>{(window.KD_CUSTOMERS || []).map(c => <option key={c.id} value={c.id}>{c.shortName || c.name}</option>)}</select>
                <select className="select" style={{ height: 30, fontSize: 12, width: 100 }} value={f.fe} onChange={e => setF(s => ({ ...s, fe: e.target.value }))}><option value="">F/E</option><option value="F">Hàng</option><option value="E">Rỗng</option></select>
                <select className="select" style={{ height: 30, fontSize: 12, width: 110 }} value={f.kind} onChange={e => setF(s => ({ ...s, kind: e.target.value }))}><option value="">Loại cont</option><option value="rf">Cont lạnh</option><option value="dry">Cont khô</option></select>
                <select className="select" style={{ height: 30, fontSize: 12, width: 120 }} value={f.dwell} onChange={e => setF(s => ({ ...s, dwell: Number(e.target.value) }))}><option value={0}>Ngày lưu</option><option value={5}>≥ 5 ngày</option><option value={10}>≥ 10 ngày</option></select>
                <select className="select" style={{ height: 30, fontSize: 12, width: 140 }} value={f.job} onChange={e => setF(s => ({ ...s, job: e.target.value }))}><option value="">Job</option>{jobs.map(j => <option key={j.id} value={j.id}>{j.id}</option>)}</select>
                <select className="select" style={{ height: 30, fontSize: 12, width: 130 }} value={f.dest} onChange={e => setF(s => ({ ...s, dest: e.target.value }))}><option value="">Cảng đích</option>{[...new Set(inYard.map(ydDest).filter(Boolean))].sort().map(d => <option key={d}>{d}</option>)}</select>
                {hlOn && <button className="btn btn-sm ghost" onClick={() => setF({ line: "", customer: "", fe: "", kind: "", dwell: 0, job: "", dest: "", nos: null, nosTxt: "" })}>Bỏ lọc</button>}
                {hlOn && <span style={{ fontSize: 12, fontWeight: 600 }}>{inYard.filter(hlFn).length} cont khớp</span>}
                <button className="btn btn-sm" style={{ marginLeft: "auto" }} title="Excel: mỗi line 1 sheet (mặt cắt row × tier) + tổng hợp + danh sách cont" onClick={() => view ? exportMap(YD_BLOCKS.filter(b => b.yard === view).map(b => b.id).sort((a, b) => a.localeCompare(b, "en", { numeric: true })), YD_YARDS[view].zone) : exportMap(YD_BLOCKS.map(b => b.id).sort((a, b) => a.localeCompare(b, "en", { numeric: true })), "Toàn bãi")}><Icon name="download" size={13}/> Xuất sơ đồ {view ? YD_YARDS[view].zone : "toàn bãi"}</button>
              </div>
              <div style={{ position: "relative" }}>
                <div className="row" style={{ position: "absolute", top: 8, left: 8, gap: 4, zIndex: 2, flexWrap: "wrap" }}>
                  {[["", "Toàn bãi"], ...Object.entries(YD_YARDS).map(([k, y]) => [k, y.zone])].map(([k, l]) => <button key={l} className={`btn btn-sm ${view === k ? "primary" : ""}`} style={{ background: view === k ? undefined : "rgba(255,255,255,.92)" }} onClick={() => setView(k)}>{l}</button>)}
                </div>
                <YdMap stats={stats} pick={pick} onPick={(b) => { setPick(b); setTier(1); if (!placing) setSel(null); }} focus={focus} hl={hlOn} view={view} />
              </div>
              <div className="row" style={{ gap: 12, padding: "8px 12px", fontSize: 11, borderTop: "1px solid var(--line)", flexWrap: "wrap" }}>
                {hlOn ? <span className="muted">Màu đậm = nhiều cont khớp bộ lọc</span> : [["#E6ECF2", "Trống"], ["#BFE3D0", "< 40%"], ["#7CC8A4", "40–65%"], ["#F2C063", "65–85%"], ["#E5735C", "> 85%"]].map(([c, l]) => <span key={l} style={{ display: "inline-flex", gap: 4, alignItems: "center" }}><i style={{ width: 10, height: 10, background: c, borderRadius: 2, display: "inline-block" }}></i>{l}</span>)}
                <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}><i style={{ width: 10, height: 10, border: "1px dashed #2563EB", borderRadius: 2, display: "inline-block" }}></i>Line có ổ cắm lạnh (B1–B3, giả định)</span>
              </div>
            </div>
            <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto", maxHeight: 760 }}>
              {blk && (<>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <h3 style={{ margin: 0, fontSize: 18, display: "flex", alignItems: "center", gap: 8 }} className="mono">Line {blk.id}<button className="btn btn-sm" style={{ fontFamily: "inherit" }} onClick={() => exportMap([blk.id], `Line ${blk.id}`)}><Icon name="download" size={12}/> Xuất</button><button className={`btn btn-sm ${multi ? "primary" : ""}`} style={{ fontFamily: "inherit" }} disabled={!!placing} title="Bấm vào cont để chọn / bỏ chọn — chọn được qua nhiều line" onClick={() => { setMulti(m => !m); setSel(null); }}>{multi ? "✓ Đang chọn nhiều" : "Chọn nhiều"}</button></h3>
                    <span className="muted" style={{ fontSize: 12 }}>{YD_YARDS[blk.yard].zone} · {ydKind(blk.id)}</span>
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 4 }}><b>{stats[blk.id].teu}</b> / {blk.cap} TEU · {stats[blk.id].n} cont · {Math.round(stats[blk.id].pct * 100)}% · {blk.rows} row × {YD_TIERS} tier</div>
                  <div style={{ height: 6, background: "var(--bg-sunken)", borderRadius: 3, marginTop: 6 }}><div style={{ width: Math.min(100, stats[blk.id].pct * 100) + "%", height: "100%", borderRadius: 3, background: ydHeat(stats[blk.id].pct) }}></div></div>
                </div>
                {multi && <div className="row" style={{ gap: 8, alignItems: "center", fontSize: 12 }}>
                  <span className="muted">Bấm cont để chọn / bỏ chọn.</span>
                  <button className="btn btn-sm" disabled={!tierConts.length} onClick={() => setPicks(p => [...new Set([...p, ...tierConts.map(c => c.no)])])}>Chọn cả line {blk.id} ({tierConts.length})</button>
                  {tierConts.some(c => pickSet.has(c.no)) && <button className="btn btn-sm ghost" onClick={() => setPicks(p => p.filter(no => !tierConts.some(c => c.no === no)))}>Bỏ chọn line {blk.id}</button>}
                </div>}
                <YdBayView b={blk.id} sel={sel} picked={multi || picks.length ? pickSet : null} onCont={(no) => { if (placing) return; if (multi) togPick(no); else setSel(no); }} placing={placing} onSlot={doPlace} hlFn={hlFn} />
                {picks.length > 0 && <div style={{ position: "sticky", bottom: 0, zIndex: 3, padding: "10px 12px", borderRadius: "var(--r-sm)", background: "#FFFBEB", border: "1px solid #FCD34D", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <b style={{ fontSize: 13 }}>{pickConts.length} cont đã chọn</b>
                  <span className="muted" style={{ fontSize: 11.5 }}>{[...new Set(pickConts.map(c => c.pos.b))].slice(0, 6).join(", ")}</span>
                  <button className="btn btn-sm primary" style={{ marginLeft: "auto" }} disabled={!pickConts.length} onClick={exportPicks}><Icon name="download" size={12}/> Xuất Excel</button>
                  {ydCanMove() && (() => { const mv = pickConts.filter(c => !ydOpenLc(c.no) && !c.lock); return <button className="btn btn-sm accent" disabled={!mv.length} title={mv.length < pickConts.length ? `${pickConts.length - mv.length} cont đang khoá hoặc trong lệnh luân chuyển khác — bỏ qua` : ""} onClick={() => setMoving({ conts: mv, done: () => setPicks([]) })}>Luân chuyển {mv.length}</button>; })()}
                  <button className="btn btn-sm ghost" onClick={() => setPicks([])}>Bỏ chọn</button>
                </div>}
              </>)}
              {selC && !placing && !multi && (
                <div className="card" style={{ padding: 14, background: "var(--bg-canvas)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><b className="mono" style={{ fontSize: 16 }}>{tlContFmt(selC.no)}</b><button className="icon-btn" onClick={() => setSel(null)}><Icon name="x" size={14}/></button></div>
                  <div style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: "4px 10px", fontSize: 12.5, marginTop: 8 }}>
                    {selC.lock && <><span className="muted">Khoá</span><span style={{ color: "#B91C1C", fontWeight: 600 }}>🔒 Đang khoá · {ddPerson(selC.lock.by).name} · {selC.lock.at}{selC.lock.note ? ` · ${selC.lock.note}` : ""}</span></>}
                    <span className="muted">Vị trí</span><b className="mono">{selC.loc || "Chờ xếp bãi"}{ydConflict(selC.no) && <span style={{ color: "#B91C1C", fontFamily: "inherit", fontWeight: 600 }}> · cần xếp lại (trùng chỗ với {tlContFmt(ydConflict(selC.no))})</span>}</b>
                    <span className="muted">Loại · F/E</span><span>{selC.type} · {selC.fe === "F" ? "Hàng" : "Rỗng"}</span>
                    <span className="muted">Hãng tàu</span><span>{selC.line}</span>
                    <span className="muted">Cảng đích</span><span style={{ fontWeight: ydDest(selC) ? 600 : undefined }}>{ydDest(selC) || "—"}</span>
                    <span className="muted">Khách hàng</span><span>{selC.customer ? ddCus(selC.customer).name : "—"}</span>
                    <span className="muted">Job</span><span className="mono">{selC.job || "—"}</span>
                    <span className="muted">Vào bãi</span><span>{selC.gateInAt || "—"} · {selC.via || ""}</span>
                    <span className="muted">Số ngày lưu</span><span style={{ color: ddDwell(selC.gateInAt) >= 10 ? "var(--st-danger)" : ddDwell(selC.gateInAt) >= 5 ? "var(--st-warning)" : undefined, fontWeight: 600 }}>{ddDwell(selC.gateInAt)} ngày</span>
                    <span className="muted">Lệnh hãng tàu</span><span className="mono">{(window.DD_SHIP_ORDERS || []).filter(o => o.conts.includes(selC.no)).map(o => o.id).join(", ") || "—"}</span>
                    <span className="muted">Dịch vụ</span><span>{DD_VAS.filter(v => v.no === selC.no).map(v => `${v.type} ×${v.qty}`).join(", ") || "—"}</span>
                  </div>
                  <div className="row" style={{ gap: 8, marginTop: 10 }}>
                    <button className="btn btn-sm" onClick={() => setHist(selC.no)}>Lịch sử đầy đủ</button>
                    {ydCanMove() && selC.inPort && !ydOpenLc(selC.no) && !selC.lock && <button className="btn btn-sm accent" onClick={() => setMoving({ conts: [selC] })}>Luân chuyển</button>}
                    {ydCanMove() && selC.inPort && (selC.lock
                      ? <button className="btn btn-sm" onClick={() => { if (!window.confirm(`Mở khoá ${tlContFmt(selC.no)}? Cont sẽ được đảo chuyển / luân chuyển lại bình thường.`)) return; ydSetLock(selC, false, DD_ME.id); refresh(); flash(`Đã mở khoá ${tlContFmt(selC.no)}`); }}>🔓 Mở khoá</button>
                      : <button className="btn btn-sm" onClick={() => { const note = window.prompt(`Khoá ${tlContFmt(selC.no)} — không cho chuyển cho đến khi mở khoá.\nLý do (không bắt buộc):`, ""); if (note === null) return; ydSetLock(selC, true, DD_ME.id, note.trim()); refresh(); flash(`Đã khoá ${tlContFmt(selC.no)}`); }}>🔒 Khoá cont</button>)}
                    {ydOpenLc(selC.no) && <span style={{ fontSize: 11.5, color: "var(--st-warning)" }}>Đang trong lệnh {ydOpenLc(selC.no).id}</span>}
                    {ydBlocked(selC) && <span style={{ fontSize: 11.5, color: "var(--st-warning)" }}>Có cont đè phía trên: {tlContFmt(ydBlocked(selC))}</span>}
                  </div>
                  <div className="muted" style={{ fontSize: 11.5, marginTop: 10, marginBottom: 4 }}>Lịch sử di chuyển</div>
                  {(selC.moves || []).slice(0, 6).map((m, i) => <div key={i} style={{ fontSize: 12, display: "flex", gap: 8 }}><span className="mono muted" style={{ width: 110 }}>{m.at}</span><span>{m.from} → <b className="mono">{m.to}</b>{m.note ? ` · ${m.note}` : ""}</span></div>)}
                </div>
              )}
            </div>
          </div>
        )}
        {tab === "pending" && (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Số cont</th><th style={{ width: 110 }}>Loại</th><th style={{ width: 100 }}>Hãng</th><th>Khách hàng · Job</th><th style={{ width: 160 }}>Vào cảng</th><th style={{ width: 200 }}>Gợi ý line</th><th style={{ width: 110 }}></th></tr></thead>
            <tbody>
              {pending.length === 0 && <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 24 }}>Không có cont chờ xếp bãi</td></tr>}
              {pending.map(c => <tr key={c.no} style={{ background: sel === c.no ? "var(--st-warning-bg)" : undefined }}>
                <td className="mono" style={{ fontWeight: 600 }}>{tlContFmt(c.no)}</td><td style={{ fontSize: 12 }}>{c.type} · {c.fe === "F" ? "Hàng" : "Rỗng"}</td><td style={{ fontSize: 12 }}>{c.line}</td>
                <td style={{ fontSize: 12 }}>{c.customer ? ddCusShort(c.customer) : "—"}<div className="muted mono" style={{ fontSize: 11 }}>{c.job || ""}</div></td>
                <td style={{ fontSize: 12 }}>{c.gateInAt}<div className="muted" style={{ fontSize: 11 }}>{c.via}</div></td>
                <td style={{ fontSize: 12 }}>{ydSuggest(c).map(s => s.b).join(" · ") || <span style={{ color: "var(--st-danger)" }}>Hết chỗ phù hợp</span>}</td>
                <td><button className="btn btn-sm ghost" onClick={() => setHist(c.no)}>Lịch sử</button></td></tr>)}
            </tbody></table></div>
        )}
        {tab === "vas" && <DdYardScreen go={go} embed />}
      </div>
      <div className="muted" style={{ fontSize: 11.5, marginTop: 8 }}>Vị trí đọc Line-Row-Tier (VD C3-01-1). Sức chứa theo bản vẽ thiết kế. Tối đa 5 tier. Cont đặt vuông góc với line: mỗi row 1 cont (20' hay 40'/45'), row đánh số liên tục 01, 02, 03…; chọn khu để xem từng row, màu đậm = nhiều tier.</div>
      {hist && <DdContHistory no={hist} onClose={() => setHist(null)} onLocate={locate} />}
      {moving && <DdYardMoveModal conts={moving.conts} onClose={() => setMoving(null)} onDone={(m) => { moving.done && moving.done(); setMoving(null); setSel(null); refresh(); flash(m); }} />}
      <KdToast text={toast} />
    </div>
  );
};

Object.assign(window, { ydDest, ydConflict, ydLockTxt, ydSetLock, DdYardMapScreen, YD_BLOCKS, YD_RULES, ydReindex, ydLocStr, ydSuggest, ydInYard, ydRules, ydCheck, ydWarn, ydAudit, ydBayNo });
