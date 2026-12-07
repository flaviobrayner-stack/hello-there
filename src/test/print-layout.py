"""Print regression: python3 src/test/print-layout.py (requires Playwright and pypdf)."""

import asyncio
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

from playwright.async_api import async_playwright
from pypdf import PdfReader

PROJECT = Path(__file__).resolve().parents[2]


class EnrollmentPrintLayoutTest(unittest.TestCase):
    def test_four_a4_pages_in_order_with_blank_verso_and_health_without_clipping(self):
        asyncio.run(self.check_print())

    async def check_print(self):
        with tempfile.TemporaryDirectory(prefix="enrollment-print-") as directory:
            temporary = Path(directory)
            html = temporary / "preview.html"
            renderer = temporary / "render.tsx"
            data = {
                "socioeconomic": {
                    "marital": 4, "individualIncome": 5, "familyIncome": 5, "working": 1,
                    "courseWork": 2, "factorFriends": 2, "factorActivities": 2,
                    "factorEmployment": 2, "factorAvailability": 2, "occupation": 7,
                    "sector": 6, "position": 5, "friendsSeparate": 2,
                    "professionalSatisfaction": 2, "financialSatisfaction": 2,
                    "socialSatisfaction": 2, "motherEducation": 5, "fatherEducation": 5,
                    "internet": 1, "computer": 2, "travelTime": 2, "repeatedYear": 2,
                },
                "student": "Maria Antonieta de Albuquerque e Souza da Silva Santos",
                "socialName": "Maria Antonieta de Albuquerque e Souza da Silva Santos",
                "mother": "Maria Antonieta de Albuquerque e Souza da Silva Santos",
                "father": "José Antônio de Albuquerque e Souza da Silva Santos",
                "guardian": "Maria Antonieta de Albuquerque e Souza da Silva Santos",
                "guardianRelation": "Avó",
                "protocol": "MAT-2027-0148",
                "cpf": "11122233344",
                "birth": "2009-04-12",
                "phone": "(81) 98765-4321",
                "course": "Redes de Computadores",
                "sex": "Feminino",
                "race": "Parda",
                "allergy": "Sim",
                "allergyDetails": "Dipirona",
                "deliveredDocuments": ["rg_cpf_estudante"],
            }
            renderer.write_text(
                'import React from "react";\n'
                'import { renderToStaticMarkup } from "react-dom/server";\n'
                'import { readFileSync, writeFileSync } from "node:fs";\n'
                f'import {{ EnrollmentDocumentPreview }} from {json.dumps(str(PROJECT / "src/components/enrollment-document-preview.tsx"))};\n'
                f'const data = {json.dumps(data)};\n'
                'const markup = renderToStaticMarkup(React.createElement(EnrollmentDocumentPreview, { data }));\n'
                f'const css = readFileSync({json.dumps(str(PROJECT / "src/components/enrollment-document-preview.css"))}, "utf8");\n'
                f'const logo = readFileSync({json.dumps(str(PROJECT / "public/secretaria-educacao.svg"))}).toString("base64");\n'
                'const document = `<html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="pdf-print-modal"><div><div></div>${markup}</div></div></body></html>`;\n'
                f'writeFileSync({json.dumps(str(html))}, document.replaceAll(\'src="/secretaria-educacao.svg"\', `src="data:image/svg+xml;base64,${{logo}}"`));\n'
            )
            subprocess.run(
                ["bun", str(renderer)], check=True, cwd=PROJECT,
                env={**os.environ, "NODE_PATH": str(PROJECT / "node_modules")},
            )
            async with async_playwright() as playwright:
                browser = await playwright.chromium.launch(headless=True)
                try:
                    for width in (1280, 390):
                        with self.subTest(viewport_width=width):
                            page = await browser.new_page(viewport={"width": width, "height": 1800})
                            await page.goto(html.as_uri(), wait_until="load")
                            await self.check_values_and_selections(page)
                            await page.emulate_media(media="print")
                            await self.check_values_and_selections(page)
                            metrics = await page.locator(".doc2027-sheet").evaluate_all("""nodes => nodes.map(node => {
                                const bounds = node.getBoundingClientRect();
                                const bottom = Math.max(bounds.top, ...Array.from(node.querySelectorAll('*'), child => child.getBoundingClientRect().bottom));
                                return { height: node.clientHeight, contentHeight: node.scrollHeight,
                                    width: node.clientWidth, contentWidth: node.scrollWidth,
                                    bottom, limit: bounds.bottom - parseFloat(getComputedStyle(node).paddingBottom) };
                            })""")
                            self.assertEqual(len(metrics), 4)
                            for sheet in metrics:
                                self.assertLessEqual(sheet["contentHeight"], sheet["height"])
                                self.assertLessEqual(sheet["contentWidth"], sheet["width"])
                                self.assertLessEqual(sheet["bottom"], sheet["limit"] + 1)
                            pdf = temporary / f"print-{width}.pdf"
                            await page.pdf(path=str(pdf), print_background=True, prefer_css_page_size=True)
                            pages = PdfReader(str(pdf)).pages
                            self.assertEqual(len(pages), 4)
                            for sheet in pages:
                                self.assertAlmostEqual(float(sheet.mediabox.width), 595.28, delta=1)
                                self.assertAlmostEqual(float(sheet.mediabox.height), 841.89, delta=1)
                            first = pages[0].extract_text()
                            blank = pages[1].extract_text()
                            second = pages[2].extract_text()
                            health = pages[3].extract_text()
                            self.assertEqual(blank.strip(), "")
                            self.assertIn("FICHA DE SAÚDE", health)
                            self.assertIn("DIPIRONA", health)
                            self.assertIn("Assinatura do(a) responsável", health)
                            self.assertIn("FICHA DE MATRÍCULA", first)
                            self.assertNotIn("QUESTIONÁRIO SOCIOECONÔMICO", first)
                            self.assertIn("QUESTIONÁRIO SOCIOECONÔMICO", second)
                            self.assertIn("15. Já repetiu algum ano?", second)
                            self.assertIn("PARA USO DA ESCOLA", second)
                            screenshots = Path("/tmp/browser/four-page-print")
                            screenshots.mkdir(parents=True, exist_ok=True)
                            for index, sheet in enumerate(await page.locator(".doc2027-sheet").all()):
                                image = await sheet.screenshot(path=str(screenshots / f"face-{index + 1}-{width}.png"))
                                if index == 1:
                                    from PIL import Image
                                    from io import BytesIO
                                    self.assertEqual(Image.open(BytesIO(image)).convert("RGB").getextrema(), ((255, 255), (255, 255), (255, 255)))
                            for label in ("Histórico escolar", "Assinatura do responsável/estudante maior", "Assinatura do(a) servidor(a) da escola"):
                                self.assertIn(label, first)
                            await page.close()
                finally:
                    await browser.close()

    async def check_values_and_selections(self, page):
        self.assertEqual(await page.locator('.doc2027-socioeconomic [data-checked="true"]').count(), 22)
        values = await page.locator(".doc2027-field-value").evaluate_all("""nodes => nodes.map(node => ({
            text: node.textContent, weight: getComputedStyle(node).fontWeight
        }))""")
        self.assertTrue(any(value["text"] == "REDES DE COMPUTADORES" for value in values))
        for value in values:
            self.assertEqual(value["text"], value["text"].upper())
            self.assertGreaterEqual(int(value["weight"]), 700)
        selections = await page.locator(".doc2027-checkbox").evaluate_all("""nodes => nodes.map(node => ({
            text: node.textContent, selected: node.parentElement.dataset.checked === 'true',
            background: getComputedStyle(node).backgroundColor,
            border: getComputedStyle(node).borderTopColor
        }))""")
        self.assertTrue(any(selection["selected"] for selection in selections))
        for selection in selections:
            self.assertEqual(selection["text"], "")
            self.assertEqual(selection["background"], "rgb(0, 0, 0)" if selection["selected"] else "rgb(255, 255, 255)")
            self.assertEqual(selection["border"], "rgb(0, 0, 0)")
        cells = await page.locator(".doc2027-char-cell").evaluate_all("""nodes => nodes.map(node => ({
            weight: getComputedStyle(node).fontWeight, background: getComputedStyle(node).backgroundColor
        }))""")
        for cell in cells:
            self.assertGreaterEqual(int(cell["weight"]), 700)
            self.assertNotEqual(cell["background"], "rgb(0, 0, 0)")


if __name__ == "__main__":
    unittest.main()