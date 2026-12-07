import { describe, expect, it } from "vitest";
import { socioeconomicFields, socioeconomicQuestions, socioeconomicSchema, missingSocioeconomic, selectedSocioeconomic, type SocioeconomicAnswers } from "./socioeconomic";

describe("questionário socioeconômico", () => {
  it("permite rascunho incompleto sem presumir respostas", () => {
    expect(socioeconomicSchema.parse({ working: 1 })).toEqual({ working: 1 });
    expect(selectedSocioeconomic({}, "internet", ["Sim", "Não"])).toBe("");
  });
  it("exige todos os itens das 15 questões para concluir", () => {
    expect(socioeconomicQuestions).toHaveLength(15);
    expect(socioeconomicFields).toHaveLength(22);
    const full = Object.fromEntries(socioeconomicFields.map(f => [f.key, 0]));
    expect(missingSocioeconomic(full)).toEqual([]);
  });
  it.each(socioeconomicQuestions)("impede conclusão com item pendente da questão $number", q => {
    const answers: SocioeconomicAnswers = Object.fromEntries(socioeconomicFields.map(f => [f.key, 0]));
    const field = q.fields[0];
    delete answers[field.key];
    expect(missingSocioeconomic(answers)).toContain(`Socioeconômico: questão ${q.number}`);
  });
  it.each([{ internet: 2 }, { working: -1 }, { working: 0.5 }, { invented: 0 }, { internet: "Sim" }, { working: null }])("rejeita resposta inválida %j", answers => {
    expect(socioeconomicSchema.safeParse(answers).success).toBe(false);
  });
  it("mantém a questão 10 independente do fator amigos da questão 6", () => {
    const answers = socioeconomicSchema.parse({ factorFriends: 0, friendsSeparate: 2 });
    expect(selectedSocioeconomic(answers, "factorFriends", ["Muito", "Alguma", "Pouca"])).toBe("Muito");
    expect(selectedSocioeconomic(answers, "friendsSeparate", ["Muita", "Alguma", "Pouca"])).toBe("Pouca");
  });
});