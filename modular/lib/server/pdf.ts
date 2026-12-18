/**
 * PDF generation (pdf-lib, standard Helvetica). Text is sanitised to the
 * WinAnsi character set the standard fonts support.
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';

const REPLACE: Record<string, string> = {
  '≥': '>=',
  '≤': '<=',
  '→': '->',
  '←': '<-',
  '−': '-',
  '‑': '-',
  '≈': '~',
  '✓': 'Yes',
  '✗': 'No',
  '₂': '2',
  '₃': '3',
  '\u00a0': ' ',
  '\u2009': ' ',
  '\u202f': ' ',
  'Ω': 'ohm',
  'Δ': 'delta ',
};
const WIN_ANSI_EXTRA = new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ');

export function winAnsi(s: string): string {
  let out = '';
  for (const ch of s) {
    const r = REPLACE[ch];
    if (r !== undefined) {
      out += r;
      continue;
    }
    const c = ch.codePointAt(0)!;
    if ((c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || WIN_ANSI_EXTRA.has(ch)) out += ch;
    else if (c === 0x0a) out += '\n';
    else out += '?';
  }
  return out;
}

const NAVY = rgb(7 / 255, 20 / 255, 38 / 255);
const CYAN = rgb(0, 184 / 255, 232 / 255);
const STEEL = rgb(100 / 255, 116 / 255, 139 / 255);
const INK = rgb(0.1, 0.12, 0.16);

export class PdfWriter {
  private constructor(
    readonly doc: PDFDocument,
    private regular: PDFFont,
    private bold: PDFFont,
    private monoFont: PDFFont,
  ) {}
  page!: PDFPage;
  y = 0;
  readonly margin = 50;
  readonly width = 595.28;
  readonly height = 841.89;
  private pageNo = 0;
  title = '';

  static async create(title: string): Promise<PdfWriter> {
    const doc = await PDFDocument.create();
    doc.setTitle(winAnsi(title));
    doc.setAuthor('Media Stream AI Limited');
    doc.setProducer('MSAI Modular');
    doc.setCreator('modular.mediastreamai.com');
    const w = new PdfWriter(doc, await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold), await doc.embedFont(StandardFonts.Courier));
    w.title = title;
    w.newPage();
    return w;
  }

  newPage() {
    this.page = this.doc.addPage([this.width, this.height]);
    this.pageNo += 1;
    this.page.drawRectangle({ x: 0, y: this.height - 56, width: this.width, height: 56, color: NAVY });
    // Brand mark: three parallelograms.
    for (let i = 0; i < 3; i++) {
      const x0 = this.margin + i * 9;
      this.page.drawSvgPath(`M ${x0} 0 L ${x0 + 6} 0 L ${x0 + 12} -18 L ${x0 + 6} -18 Z`, { x: 0, y: this.height - 19, color: CYAN });
    }
    this.page.drawText('MSAI MODULAR', { x: this.margin + 40, y: this.height - 34, size: 12, font: this.bold, color: rgb(0.96, 0.97, 0.98) });
    this.page.drawText(winAnsi(this.title), { x: this.margin + 150, y: this.height - 34, size: 9, font: this.regular, color: rgb(0.75, 0.8, 0.86) });
    this.page.drawText(`modular.mediastreamai.com   ·   Page ${this.pageNo}`, { x: this.margin, y: 24, size: 7.5, font: this.regular, color: STEEL });
    this.y = this.height - 90;
  }

  private ensure(h: number) {
    if (this.y - h < 60) this.newPage();
  }

  private wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
    const lines: string[] = [];
    for (const para of winAnsi(text).split('\n')) {
      let line = '';
      for (const word of para.split(/\s+/)) {
        const t = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(t, size) > maxWidth && line) {
          lines.push(line);
          line = word;
        } else line = t;
      }
      lines.push(line);
    }
    return lines;
  }

  heading(text: string, size = 16) {
    this.ensure(size + 16);
    this.y -= 6;
    this.page.drawText(winAnsi(text), { x: this.margin, y: this.y, size, font: this.bold, color: NAVY });
    this.y -= size * 0.5;
    this.page.drawRectangle({ x: this.margin, y: this.y, width: 36, height: 2, color: CYAN });
    this.y -= 14;
  }

  paragraph(text: string, size = 9.5, colour = INK) {
    for (const line of this.wrap(text, this.regular, size, this.width - this.margin * 2)) {
      this.ensure(size + 4);
      this.page.drawText(line, { x: this.margin, y: this.y, size, font: this.regular, color: colour });
      this.y -= size + 3.5;
    }
    this.y -= 4;
  }

  note(text: string) {
    this.paragraph(text, 7.8, STEEL);
  }

  /** Table: column widths are fractions of the content width. */
  table(headers: string[], rows: string[][], widths: number[], size = 8) {
    const total = this.width - this.margin * 2;
    const cols = widths.map((w) => w * total);
    const drawRow = (cells: string[], header: boolean) => {
      const font = header ? this.bold : this.regular;
      const wrapped = cells.map((c, i) => this.wrap(c, font, size, cols[i]! - 6));
      const h = Math.max(...wrapped.map((l) => l.length)) * (size + 2.5) + 5;
      this.ensure(h);
      if (header) this.page.drawRectangle({ x: this.margin, y: this.y - h + size + 1, width: total, height: h, color: rgb(0.93, 0.95, 0.97) });
      let x = this.margin;
      wrapped.forEach((lines, i) => {
        lines.forEach((l, j) => this.page.drawText(l, { x: x + 3, y: this.y - j * (size + 2.5), size, font, color: header ? NAVY : INK }));
        x += cols[i]!;
      });
      this.y -= h;
      this.page.drawLine({ start: { x: this.margin, y: this.y + size - 1 }, end: { x: this.margin + total, y: this.y + size - 1 }, thickness: 0.4, color: rgb(0.85, 0.88, 0.91) });
    };
    drawRow(headers, true);
    for (const r of rows) drawRow(r, false);
    this.y -= 8;
  }

  keyValues(pairs: [string, string][]) {
    this.table(['Item', 'Value'], pairs.map(([k, v]) => [k, v]), [0.45, 0.55]);
  }

  mono(text: string) {
    for (const line of this.wrap(text, this.monoFont, 7.5, this.width - this.margin * 2)) {
      this.ensure(11);
      this.page.drawText(line, { x: this.margin, y: this.y, size: 7.5, font: this.monoFont, color: INK });
      this.y -= 10;
    }
  }

  async bytes(): Promise<Uint8Array> {
    return this.doc.save();
  }
}
