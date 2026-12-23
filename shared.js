/* =========================================================================
   shared.js - Utilitas bersama untuk Portal Ortu & Dashboard Panitia
   ========================================================================= */

var API_URL = "https://script.google.com/macros/s/AKfycby7UqTxUAavuTDIx5u9dGyYSfzmg0l4CUiPUnBW0qLt_896N_JPFbSypGltykNogFQ/exec";

var FALLBACK_CFG = {
  sekolah: "SMP Al Azhar Syifa Budi Parahyangan",
  ta: "2027/2028",
  logo: "https://i.ibb.co.com/zWNgLkPD/Logo-ASBP.jpg",
  adminWA: "6289696089428"
};

var KARTU_CSS =
  '.kartu{border:2px solid #005a4f;border-radius:8px;padding:16px;background:#fff;color:#222;font-family:Arial,sans-serif;font-size:11px;box-sizing:border-box}' +
  '.kartu-kop{text-align:center;margin-bottom:12px;border-bottom:3px double #005a4f;padding-bottom:8px}' +
  '.kartu-kop img{max-width:100%;height:auto;max-height:80px;display:block;margin:0 auto 6px}' +
  '.kartu-judul{text-align:center;font-size:14px;font-weight:bold;color:#005a4f;margin:10px 0 12px;text-decoration:underline;text-transform:uppercase}' +
  '.kartu-info{width:100%;border-collapse:collapse;margin-bottom:12px;font-size:12px}' +
  '.kartu-info td{padding:3px 5px;vertical-align:top;border:none}' +
  '.kartu-info td.lbl{font-weight:bold;width:140px;color:#004d40}' +
  '.kartu-tabel{width:100%;border-collapse:collapse;font-size:11px}' +
  '.kartu-tabel th,.kartu-tabel td{border:1px solid #005a4f;padding:6px 8px;text-align:left;vertical-align:top}' +
  '.kartu-tabel th{background:#e0f2f1;color:#004d40;text-align:center;text-transform:none;white-space:normal;font-size:11px}' +
  '.kartu-tabel tr:hover{background:none}' +
  '.kartu a{color:#0056b3;font-weight:bold;text-decoration:underline;word-break:break-all}' +
  '.kartu-catatan{margin-top:10px;padding:8px 10px;border:1px solid #ef6c00;background:#fff4e5;color:#7c2d12;font-size:11px;border-radius:4px;white-space:pre-line}' +
  '.kartu-note{margin-top:10px;font-size:10px;color:#555;font-style:italic;border-top:1px dashed #ccc;padding-top:5px}' +
  '@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';

var TOAST_CSS =
  '#toastBox{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:3000;display:flex;flex-direction:column;gap:8px;align-items:center;max-width:92vw}' +
  '.toast{background:#1e293b;color:#fff;padding:10px 16px;border-radius:8px;font:600 13px/1.4 "Segoe UI",system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
  '.toast.ok{background:#166534}.toast.err{background:#b91c1c}';

function injectSharedCss() {
  if (document.getElementById('sharedStyleTag')) return;
  var st = document.createElement('style');
  st.id = 'sharedStyleTag';
  st.textContent = KARTU_CSS + TOAST_CSS;
  document.head.appendChild(st);
}

function callBackend(fnName, args, onSuccess, onError) {
  args = args || [];
  if (API_URL) {
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: fnName, args: args })
    })
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      })
      .then(function (data) {
        if (onSuccess) onSuccess(data);
      })
      .catch(function (err) {
        if (onError) onError(err);
      });
    return;
  }

  if (window.google && window.google.script && window.google.script.run) {
    var runner = window.google.script.run
      .withSuccessHandler(function (res) { if (onSuccess) onSuccess(res); })
      .withFailureHandler(function (err) { if (onError) onError(err); });
    runner[fnName].apply(runner, args);
  } else if (onError) {
    onError(new Error('API_URL belum dikonfigurasi.'));
  }
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function linkify(text) {
  var s = String(text == null ? '' : text).trim();
  if (!s || s === '-') return '-';
  var re = /(https?:\/\/[^\s<>"']+|(?:meet\.google\.com|zoom\.us)\/[^\s<>"']+)/gi;
  var out = '', last = 0, m;
  while ((m = re.exec(s)) !== null) {
    out += esc(s.slice(last, m.index));
    var raw = m[0], trail = '';
    var t = raw.match(/[.,;:)\]]+$/);
    if (t) { trail = t[0]; raw = raw.slice(0, raw.length - trail.length); }
    var href = /^https?:\/\//i.test(raw) ? raw : 'https://' + raw;
    out += '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(raw) + '</a>' + esc(trail);
    last = m.index + m[0].length;
  }
  return out + esc(s.slice(last));
}

function kartuHtml(p, cfg) {
  var huruf = 'ABCDEF';
  var h = '<div class="kartu"><div class="kartu-kop">';
  h += '<img src="' + esc(cfg.logo) + '" alt="Kop surat" onerror="this.style.display=\'none\'">';
  h += '</div><div class="kartu-judul">Kartu Tes Seleksi Penerimaan Murid Baru (SPMB)</div>';
  h += '<table class="kartu-info">' +
       '<tr><td class="lbl">No. Calon Murid</td><td>: <b>' + esc(p.no) + '</b></td></tr>' +
       '<tr><td class="lbl">Nama Calon Murid</td><td>: ' + esc(p.nama) + '</td></tr>' +
       '<tr><td class="lbl">Asal Sekolah</td><td>: ' + esc(p.sekolah) + '</td></tr>' +
       '<tr><td class="lbl">Gelombang / Sesi</td><td>: ' + esc(p.gel || '-') + ' / ' + esc(p.sesi || '-') + '</td></tr></table>';
  h += '<table class="kartu-tabel"><thead><tr>' +
       '<th style="width:28%">KEGIATAN</th><th style="width:25%">WAKTU</th><th style="width:28%">TEMPAT / LOKASI</th><th style="width:19%">KETERANGAN</th>' +
       '</tr></thead><tbody>';
  (p.jadwal || []).forEach(function (j, i) {
    h += '<tr><td><b>' + huruf.charAt(i) + '. ' + esc(j.nama) + '</b></td>' +
         '<td>Tgl: ' + esc(j.tgl || '-') + '<br>Pukul: ' + esc(j.jam || '-') + '</td>' +
         '<td>' + linkify(j.tempat) + '</td>' +
         '<td>' + esc(j.ket || '') + '</td></tr>';
  });
  h += '</tbody></table>';
  if (p.catatan) h += '<div class="kartu-catatan"><b>Catatan Panitia:</b> ' + linkify(p.catatan) + '</div>';
  h += '<div class="kartu-note">* Harap membawa kartu tes ini dalam bentuk fisik atau digital saat pelaksanaan tes. Admin SMP: wa.me/' + esc(cfg.adminWA) + '</div></div>';
  return h;
}

function printKartu(p, cfg, onPrinted) {
  var w = window.open('', '_blank', 'width=900,height=900');
  if (!w) {
    toast('Pop-up diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.', 'err');
    return false;
  }
  var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Kartu SPMB - ' + esc(p.no) + '</title><style>' +
    KARTU_CSS + '@page{size:A4 portrait;margin:12mm}body{margin:0;font-family:Arial,sans-serif;background:#fff}' +
    '</style></head><body>' + kartuHtml(p, cfg) +
    '<script>window.addEventListener("load",function(){setTimeout(function(){window.focus();window.print();},250);});' +
    'window.addEventListener("afterprint",function(){window.close();});</' + 'script></body></html>';
  w.document.open();
  w.document.write(html);
  w.document.close();
  if (onPrinted) onPrinted();
  return true;
}

function downloadBase64(dataUrl, filename) {
  try {
    var bin = atob(String(dataUrl).split(',')[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
    return url;
  } catch (e) {
    return dataUrl;
  }
}

function toast(msg, type) {
  var box = document.getElementById('toastBox');
  if (!box) { box = document.createElement('div'); box.id = 'toastBox'; document.body.appendChild(box); }
  var t = document.createElement('div');
  t.className = 'toast ' + (type || 'info');
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, type === 'err' ? 6000 : 3200);
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js')
    .catch(function (err) { console.error('Gagal mendaftarkan service worker:', err); });
}

/* =========================================================================
   Tanggal, pencarian toleran salah ketik, dan ekspor .xlsx
   ========================================================================= */

var HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var BULAN_MAP = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, aug: 8, ags: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };

function fmtYmd(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31) return '';
  return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
}

// "05 Jan 2027" / "5 Januari 2027" / "05/01/2027" / "2027-01-05" -> "2027-01-05" ('' jika tidak dikenali)
function parseTgl(v) {
  var s = String(v == null ? '' : v).trim().toLowerCase();
  if (!s) return '';
  var m = s.match(/(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})/);
  if (m) return fmtYmd(+m[1], +m[2], +m[3]);
  m = s.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) { var y = +m[3]; if (y < 100) y += 2000; return fmtYmd(y, +m[2], +m[1]); }
  m = s.match(/(\d{1,2})\s+([a-z]{3,})\.?\s+(\d{4})/);
  if (m) { var mo = BULAN_MAP[m[2].slice(0, 3)]; if (mo) return fmtYmd(+m[3], mo, +m[1]); }
  return '';
}

function fmtTglID(ymd) {
  var p = String(ymd || '').split('-');
  if (p.length !== 3) return String(ymd || '');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  return HARI_ID[d.getDay()] + ', ' + (+p[2]) + ' ' + BULAN_ID[+p[1] - 1] + ' ' + p[0];
}

// Samakan ejaan umum: Rizky=Rizki, Muhammad=Mohammad=Muhamad, Achmad=Ahmad, Aisyah=Aisah, huruf ganda diringkas
function normSearch(s) {
  var t = String(s == null ? '' : s).toLowerCase();
  try { t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {}
  t = t.replace(/dj/g, 'j').replace(/tj/g, 'c').replace(/oe/g, 'u').replace(/sy/g, 's')
       .replace(/kh/g, 'h').replace(/ch/g, 'h').replace(/y/g, 'i').replace(/o/g, 'u')
       .replace(/([a-z])\1+/g, '$1');
  return t.replace(/[^a-z0-9]+/g, ' ').trim();
}
function searchIndex(text) { var n = normSearch(text); return { s: n, c: n.replace(/ /g, '') }; }
function searchTokens(q) {
  return String(q == null ? '' : q).split(/\s+/).filter(Boolean)
    .map(function (t) { return normSearch(t).replace(/ /g, ''); }).filter(Boolean);
}
function searchMatch(idx, toks) {
  for (var i = 0; i < toks.length; i++) {
    if (idx.s.indexOf(toks[i]) < 0 && idx.c.indexOf(toks[i]) < 0) return false;
  }
  return true;
}

/* ---------- Penulis .xlsx tanpa pustaka (zip tanpa kompresi) ---------- */
var XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function xmlEsc(v) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

var _crcTable = null;
function crc32(bytes) {
  if (!_crcTable) {
    _crcTable = [];
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      _crcTable[n] = c >>> 0;
    }
  }
  var crc = 0xFFFFFFFF;
  for (var i = 0; i < bytes.length; i++) crc = _crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function zipStore(files, mime) {
  var enc = new TextEncoder(), parts = [], central = [], offset = 0;
  function u16(v) { return [v & 255, (v >>> 8) & 255]; }
  function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
  files.forEach(function (f) {
    var nameB = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data), size = data.length;
    var local = [0x50, 0x4B, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(size), u32(size), u16(nameB.length), u16(0));
    parts.push(new Uint8Array(local), nameB, data);
    var cen = [0x50, 0x4B, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(size), u32(size),
      u16(nameB.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset));
    central.push(new Uint8Array(cen), nameB);
    offset += local.length + nameB.length + size;
  });
  var cenSize = 0;
  central.forEach(function (c) { cenSize += c.length; });
  var end = [0x50, 0x4B, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(cenSize), u32(offset), u16(0));
  return new Blob(parts.concat(central, [new Uint8Array(end)]), { type: mime || XLSX_MIME });
}

function xlsxColName(i) {
  var s = '';
  i++;
  while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); }
  return s;
}

// headers: array judul; rows: array of array (semua disimpan sebagai teks); widths: lebar kolom (opsional)
function buildXlsx(headers, rows, sheetName, widths) {
  var NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  var HDR = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  function cell(c, r, v, st) {
    return '<c r="' + xlsxColName(c) + r + '" t="inlineStr" s="' + st + '"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>';
  }
  var sd = '<row r="1" ht="24" customHeight="1">' + headers.map(function (h, i) { return cell(i, 1, h, 1); }).join('') + '</row>';
  rows.forEach(function (row, ri) {
    sd += '<row r="' + (ri + 2) + '">' + row.map(function (v, i) { return cell(i, ri + 2, v, 2); }).join('') + '</row>';
  });
  var cols = '<cols>' + headers.map(function (h, i) {
    return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + ((widths && widths[i]) || 18) + '" customWidth="1"/>';
  }).join('') + '</cols>';
  var last = xlsxColName(headers.length - 1) + (rows.length + 1);
  var sheet = HDR + '<worksheet xmlns="' + NS + '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="15"/>' + cols + '<sheetData>' + sd + '</sheetData><autoFilter ref="A1:' + last + '"/></worksheet>';
  var styles = HDR + '<styleSheet xmlns="' + NS + '">' +
    '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF005A4F"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
    '<border><left style="thin"><color rgb="FFD3D3D3"/></left><right style="thin"><color rgb="FFD3D3D3"/></right><top style="thin"><color rgb="FFD3D3D3"/></top><bottom style="thin"><color rgb="FFD3D3D3"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  var name = xmlEsc(String(sheetName || 'Data').replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31));
  var R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var PK = 'http://schemas.openxmlformats.org/package/2006/relationships';
  return zipStore([
    { name: '[Content_Types].xml', text: HDR + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { name: '_rels/.rels', text: HDR + '<Relationships xmlns="' + PK + '"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', text: HDR + '<workbook xmlns="' + NS + '" xmlns:r="' + R + '"><sheets><sheet name="' + name + '" sheetId="1" r:id="rId1"/></sheets></workbook>' },
    { name: 'xl/_rels/workbook.xml.rels', text: HDR + '<Relationships xmlns="' + PK + '"><Relationship Id="rId1" Type="' + R + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + R + '/styles" Target="styles.xml"/></Relationships>' },
    { name: 'xl/worksheets/sheet1.xml', text: sheet },
    { name: 'xl/styles.xml', text: styles }
  ]);
}
