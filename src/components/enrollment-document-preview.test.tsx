// @vitest-environment jsdom

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EnrollmentDocumentPreview, type EnrollmentDocumentData } from "./enrollment-document-preview";

const completeData: EnrollmentDocumentData = {
  protocol: "MAT-2027-0001",
  student: "Aluna Exemplo da Silva",
  socialName: "Aluna Exemplo",
  cpf: "12345678901",
  birth: "2010-05-20",
  shift: "Integral",
  course: "Administração",
  cotista: "Sim",
  quota: "Escola Pública",
  email: "aluna@example.com",
  phone: "(81) 99999-0000",
  sex: "Feminino",
  race: "Parda",
  maritalStatus: "Casado(a)",
  mother: "Mãe Exemplo",
  motherOccupation: "Professora",
  father: "Pai Exemplo",
  fatherOccupation: "Motorista",
  birthplace: "Bezerros",
  birthplaceUf: "PE",
  pcd: "Sim",
  pcdType: "Deficiência física",
  address: "Rua das Flores, 145, Apartamento 101",
  neighborhood: "Centro",
  city: "Bezerros",
  state: "PE",
  cep: "55660-000",
  guardian: "Tia Exemplo",
  guardianRelation: "Tio/Tia",
  transport: "Sim",
  transportType: "Van",
  healthInsurance: "Sim",
  hospital: "Hospital Credenciado Exemplo",
  familyHospital: "Hospital da Família Exemplo",
  allergy: "Sim",
  allergyDetails: "Dipirona",
  medication: "Não",
  bloodType: "O",
  rhFactor: "POSITIVO",
  emergencyName: "Contato Exemplo",
  emergencyRelation: "Tia",
  emergencyContact: "(81) 98888-0000",
  healthNotes: "Não",
  deliveredDocuments: ["rg_cpf_estudante", "certidao_nascimento", "ficha_18"],
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function choice(container: HTMLElement, question: number, label: string) {
  return container.querySelector(`[data-question="${question}"] [data-choice="${label}"]`);
}

function field(container: HTMLElement, label: string) {
  const element = Array.from(container.querySelectorAll(".doc2027-field")).find(
    (candidate) => candidate.querySelector(".doc2027-field-label")?.textContent === `${label}:`,
  );
  return element?.querySelector(".doc2027-field-value")?.textContent;
}

describe("EnrollmentDocumentPreview — modelo 2027", () => {
  it("gera exatamente três folhas, sem folhas em branco do modelo antigo", () => {
    const { container } = render(<EnrollmentDocumentPreview data={completeData} />);
    const sheets = container.querySelectorAll(".doc2027-sheet");

    expect(sheets).toHaveLength(3);
    expect(sheets[0]).toHaveAttribute("aria-label", "Página 1 — Ficha de matrícula");
    expect(sheets[1]).toHaveAttribute("aria-label", "Página 2 — Questionário socioeconômico");
    expect(sheets[2]).toHaveAttribute("aria-label", "Página 3 — Ficha de saúde do(a) estudante");
  });

  it("preenche os dados cadastrados e separa rua, número e complemento", () => {
    const { container } = render(<EnrollmentDocumentPreview data={completeData} />);

    expect(field(container, "Nome (como no documento)")).toBe("Aluna Exemplo da Silva");
    expect(field(container, "CPF")).toBe("123.456.789-01");
    expect(field(container, "Data de nascimento")).toBe("20/05/2010");
    expect(field(container, "Rua/Avenida (sem número)")).toBe("Rua das Flores");
    expect(field(container, "Número")).toBe("145");
    expect(field(container, "Complemento")).toBe("Apartamento 101");
    expect(field(container, "Cota")).toBe("Escola Pública");
  });

  it("preserva números de endereço com espaço, barra ou prefixo e não descarta formatos não reconhecidos", () => {
    const cases = [
      { address: "Rua das Flores, 120 A, Casa", street: "Rua das Flores", number: "120 A", complement: "Casa" },
      { address: "Rua das Flores, 120/A, Casa", street: "Rua das Flores", number: "120/A", complement: "Casa" },
      { address: "Rua das Flores, Nº 120, Casa", street: "Rua das Flores", number: "Nº 120", complement: "Casa" },
      { address: "Rua das Flores, Casa Amarela", street: "Rua das Flores, Casa Amarela", number: "", complement: "" },
    ];

    for (const item of cases) {
      const view = render(<EnrollmentDocumentPreview data={{ ...completeData, address: item.address }} />);
      expect(field(view.container, "Rua/Avenida (sem número)")).toBe(item.street);
      expect(field(view.container, "Número")).toBe(item.number || " ");
      expect(field(view.container, "Complemento")).toBe(item.complement || " ");
      view.unmount();
    }
  });

  it("marca sexo, raça, estado civil, deficiência e responsável somente nas opções correspondentes", () => {
    const { container } = render(<EnrollmentDocumentPreview data={completeData} />);

    expect(container.querySelector('[data-choice="Feminino"]')).toHaveAttribute("data-checked", "true");
    expect(container.querySelector('[data-choice="Masculino"]')).toHaveAttribute("data-checked", "false");
    expect(container.querySelector('[data-choice="Parda"]')).toHaveAttribute("data-checked", "true");
    expect(container.querySelector('[data-choice="Deficiência física"]')).toHaveAttribute("data-checked", "true");
    expect(container.querySelector('[data-choice="Cegueira"]')).toHaveAttribute("data-checked", "false");
    expect(choice(container, 1, "Casado")).toHaveAttribute("data-checked", "true");
    expect(choice(container, 1, "Solteiro")).toHaveAttribute("data-checked", "false");
    expect(container.querySelector('[data-choice="Outra pessoa"]')).toHaveAttribute("data-checked", "true");
    expect(field(container, "Nome do responsável, se outra pessoa")).toBe("Tia Exemplo");
  });

  it("não inventa respostas quando o cadastro está vazio", () => {
    const { container } = render(<EnrollmentDocumentPreview data={{}} />);

    expect(container.querySelectorAll('[data-checked="true"]')).toHaveLength(0);
    for (let question = 1; question <= 15; question += 1) {
      expect(container.querySelector(`[data-question="${question}"]`)).not.toBeNull();
    }
    expect(field(container, "Nome social")).toBe(" ");
    expect(field(container, "Médico credenciado")).toBe(" ");
  });

  it("não presume estado ou prefeitura quando só o uso do transporte está cadastrado", () => {
    const { container } = render(<EnrollmentDocumentPreview data={completeData} />);

    const publicTransport = container.querySelector('[data-choice-line="Usa transporte escolar público?"]');
    expect(publicTransport?.querySelector('[data-choice="Sim do estado"]')).toHaveAttribute("data-checked", "false");
    expect(publicTransport?.querySelector('[data-choice="Sim da prefeitura"]')).toHaveAttribute("data-checked", "false");
    expect(publicTransport?.querySelector('[data-choice="Não"]')).toHaveAttribute("data-checked", "false");
    expect(container.querySelector('[data-choice="Van/kombi"]')).toHaveAttribute("data-checked", "true");
  });

  it("marca apenas os documentos entregues ou conferidos", () => {
    const { container } = render(<EnrollmentDocumentPreview data={completeData} />);

    expect(container.querySelector('[data-document="documento_foto"]')).toHaveAttribute("data-checked", "true");
    expect(container.querySelector('[data-document="cpf"]')).toHaveAttribute("data-checked", "true");
    expect(container.querySelector('[data-document="historico"]')).toHaveAttribute("data-checked", "true");
    expect(container.querySelector('[data-document="fotos"]')).toHaveAttribute("data-checked", "false");
    expect(container.querySelector('[data-document="vacinacao"]')).toHaveAttribute("data-checked", "false");
  });

  it("usa os dados de saúde existentes e mantém o médico credenciado em branco", () => {
    const { container } = render(<EnrollmentDocumentPreview data={completeData} />);

    expect(field(container, "Hospital credenciado")).toBe("Hospital Credenciado Exemplo");
    expect(field(container, "Hospital indicado pela família")).toBe("Hospital da Família Exemplo");
    expect(field(container, "Médico credenciado")).toBe(" ");
    expect(field(container, "Tipo sanguíneo")).toBe("O POSITIVO");
  });

  it("usa a mesma prévia de três folhas ao imprimir ou salvar em PDF", () => {
    const print = vi.fn();
    Object.defineProperty(window, "print", { configurable: true, value: print });
    const { container, getByRole } = render(<EnrollmentDocumentPreview data={completeData} />);

    fireEvent.click(getByRole("button", { name: "Imprimir / Salvar PDF" }));

    expect(print).toHaveBeenCalledOnce();
    expect(container.querySelectorAll(".doc2027-sheet")).toHaveLength(3);
  });
});
