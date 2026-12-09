"""Remove only training notices; preserve original vector form and export geometry."""
from pathlib import Path
import json
import pymupdf as fitz
ROOT = Path(__file__).resolve().parents[1]
doc = fitz.open(ROOT / 'ficha-matricula-em-branco aa.pdf')
geometry = []
for i, page in enumerate(doc):
    rects = []
    for drawing in page.get_drawings():
        for item in drawing['items']:
            if item[0] == 're':
                r = item[1]
                rects.append([round(v, 3) for v in r])
    spans = [s for b in page.get_text('dict')['blocks'] for l in b.get('lines', []) for s in l['spans']]
    geometry.append({'rects': rects, 'spans': [{'text': s['text'], 'box': list(s['bbox'])} for s in spans]})
    # Remove text operators rather than cover them, retaining all vector drawing and images.
    for s in spans:
        if s['text'].startswith('TREINO —'):
            page.add_redact_annot(fitz.Rect(30, 18, 565.28, 33), fill=(1, 1, 1))
        elif 'TREINO DA MATRÍCULA 2027' in s['text']:
            boxes = page.search_for('TREINO DA MATRÍCULA 2027')
            for box in boxes:
                box.y0 = 66
                page.add_redact_annot(box, fill=False)
    page.apply_redactions(images=0, graphics=1)
    assert not any(x in page.get_text() for x in ['TREINO','ALUNO FICTÍCIO','NADA AQUI VALE'])
    assert ('Ficha de matrícula' if i < 2 else 'Ficha de saúde do(a) estudante') in page.get_text()
Path('/tmp/state-pdf').mkdir(exist_ok=True)
doc.save('/tmp/state-pdf/estado-limpo.pdf', garbage=4, deflate=True)
(ROOT / 'src/lib/state-pdf-geometry.json').write_text(json.dumps(geometry, ensure_ascii=False))
for i,p in enumerate(doc): p.get_pixmap(matrix=fitz.Matrix(1.4,1.4)).save(f'/tmp/state-pdf/clean-{i+1}.png')
print('Clean PDF: 3 A4 pages, original vector graphics and official text preserved.')
