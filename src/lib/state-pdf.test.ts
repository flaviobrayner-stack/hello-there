import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import {generateStatePdf,socioeconomicSelectionRects} from './state-pdf';
import {socioeconomicLines} from './socioeconomic';
import {initialStudents} from './mock-data';
const base=initialStudents[0];if(!base)throw new Error('Missing student');
describe('independent ESTADO PDF',()=>{
 it('maps every answer to a distinct original selection square',()=>{const all=Object.fromEntries(socioeconomicLines.map(l=>[l.key,0]));const rects=socioeconomicSelectionRects(all);expect(rects).toHaveLength(22);expect(new Set(rects.map(r=>r.join(','))).size).toBe(22);expect(rects[0]).toEqual([140.304,127.5,149.304,136.5]);expect(rects[21]).toEqual([165.176,753.217,174.176,762.217]);});
 it('keeps Q10 and each Q11 dimension independent',()=>{expect(socioeconomicSelectionRects({friendsSeparate:1,professionalSatisfaction:2,financialSatisfaction:0,socialSatisfaction:1})).toEqual([[258.703,481.53,267.703,490.53],[470,511.952,479,520.952],[280,525.952,289,534.952],[375,539.952,384,548.952]]);});
 it('does not mark missing responses',()=>{expect(socioeconomicSelectionRects(undefined)).toEqual([]);});
 it('retains exactly three original A4 pages including health without mutating input',async()=>{
 const source=Uint8Array.from(readFileSync('ficha-matricula-em-branco aa.pdf'));const s={...base,socioeconomic:{working:1}};const before=structuredClone(s);const pdf=await PDFDocument.load(Buffer.from(await generateStatePdf(s,source)).toString("base64"));expect(pdf.getPageCount()).toBe(3);for(const p of pdf.getPages()){expect(p.getWidth()).toBeCloseTo(595.28,1);expect(p.getHeight()).toBeCloseTo(841.89,1);}expect(s).toEqual(before);
 });
});
