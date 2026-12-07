import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EnrollmentDocumentPreview } from "./enrollment-document-preview";
import { socioeconomicFields } from "../lib/socioeconomic";

afterEach(cleanup);
describe("respostas na página 3", () => {
  it("marca os 22 itens das 15 questões e mantém matrícula, branco e saúde inalterados", () => {
    const { container, rerender } = render(<EnrollmentDocumentPreview data={{}} />);
    const health = container.querySelector(".doc2027-health")?.innerHTML;
    const first = container.querySelector(".doc2027-enrollment")?.innerHTML;
    const socioeconomic = Object.fromEntries(socioeconomicFields.map(f => [f.key, f.options.length - 1]));
    rerender(<EnrollmentDocumentPreview data={{ socioeconomic }} />);
    expect(container.querySelectorAll('.doc2027-socioeconomic [data-checked="true"]')).toHaveLength(22);
    for (const q of container.querySelectorAll('[data-question]')) expect(q.querySelector('[data-checked="true"]')).not.toBeNull();
    expect(container.querySelector(".doc2027-enrollment")?.innerHTML).toBe(first);
    expect(container.querySelectorAll(".doc2027-sheet")).toHaveLength(4);
    expect(container.querySelector(".doc2027-health")?.innerHTML).toBe(health);
    expect(container.querySelector(".doc2027-blank")?.childNodes).toHaveLength(0);
  });
  it("não marca respostas ausentes ou deduzidas de outro campo", () => {
    const { container } = render(<EnrollmentDocumentPreview data={{ maritalStatus: "Solteiro", socioeconomic: { working: 1 } }} />);
    expect(container.querySelectorAll('.doc2027-socioeconomic [data-checked="true"]')).toHaveLength(1);
    expect(container.querySelector('[data-question="4"] [data-checked="true"]')?.getAttribute("data-choice")).toBe("Não");
  });
});