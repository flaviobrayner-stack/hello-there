import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EnrollmentDocumentPreview } from "./enrollment-document-preview";
import { socioeconomicFields } from "../lib/socioeconomic";

afterEach(cleanup);
describe("respostas na folha 2", () => {
  it("marca os 22 itens das 15 questões e mantém folhas 1 e 3 inalteradas", () => {
    const { container, rerender } = render(<EnrollmentDocumentPreview data={{}} />);
    const first = container.querySelector(".doc2027-enrollment")?.innerHTML;
    const third = container.querySelector(".doc2027-health")?.innerHTML;
    const socioeconomic = Object.fromEntries(socioeconomicFields.map(f => [f.key, f.options.length - 1]));
    rerender(<EnrollmentDocumentPreview data={{ socioeconomic }} />);
    expect(container.querySelectorAll('.doc2027-socioeconomic [data-checked="true"]')).toHaveLength(22);
    for (const q of container.querySelectorAll('[data-question]')) expect(q.querySelector('[data-checked="true"]')).not.toBeNull();
    expect(container.querySelector(".doc2027-enrollment")?.innerHTML).toBe(first);
    expect(container.querySelector(".doc2027-health")?.innerHTML).toBe(third);
  });
  it("não marca respostas ausentes ou deduzidas de outro campo", () => {
    const { container } = render(<EnrollmentDocumentPreview data={{ maritalStatus: "Solteiro", socioeconomic: { working: 1 } }} />);
    expect(container.querySelectorAll('.doc2027-socioeconomic [data-checked="true"]')).toHaveLength(1);
    expect(container.querySelector('[data-question="4"] [data-checked="true"]')?.getAttribute("data-choice")).toBe("Não");
  });
});