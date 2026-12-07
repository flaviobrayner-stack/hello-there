import { z } from "zod";

const income = ["Até R$ 500,00", "De R$ 500,01 a R$ 1.000,00", "De R$ 1.000,01 a R$ 3.000,00", "De R$ 3.000,01 a R$ 6.000,00", "De R$ 6.000,01 a R$ 9.000,00", "Acima de R$ 9.000,00"];
const education = ["Não estudou ou não completou o 5º ano", "Completou o 5º ano, mas não o 9º", "Completou o 9º ano, mas não o ensino médio", "Completou o ensino médio, mas não a faculdade", "Completou a faculdade", "Não sei"];
const importance = ["Muito", "Alguma", "Pouca"];
const satisfaction = ["Muito", "Parcialmente", "Pouco"];
export const socioeconomicQuestions = [
  { number: 1, title: "Estado civil", fields: [{ key: "marital", label: "Estado civil", options: ["Solteiro", "Casado", "Desquitado", "Viúvo", "União Informal"] }] },
  { number: 2, title: "Renda individual", fields: [{ key: "individualIncome", label: "Renda individual", options: income }] },
  { number: 3, title: "Renda familiar", fields: [{ key: "familyIncome", label: "Renda familiar", options: income }] },
  { number: 4, title: "Está trabalhando?", fields: [{ key: "working", label: "Está trabalhando?", options: ["Sim", "Não"] }] },
  { number: 5, title: "Se trabalha, está na área do curso?", fields: [{ key: "courseWork", label: "Se trabalha, está na área do curso?", options: ["Sim", "Não", "Não estou trabalhando"] }] },
  { number: 6, title: "Importância dos fatores na escolha do curso", fields: [
    { key: "factorFriends", label: "Amigos ou colegas já se matricularam nele", options: importance },
    { key: "factorActivities", label: "Gosto das atividades relacionadas ao curso", options: ["Muita", "Alguma", "Pouca"] },
    { key: "factorEmployment", label: "Pela oportunidade de emprego", options: importance },
    { key: "factorAvailability", label: "Foi o curso em que consegui me matricular", options: importance },
  ] },
  { number: 7, title: "Ocupação", fields: [{ key: "occupation", label: "Ocupação", options: ["Funcionário Público", "Empregado na iniciativa Privada", "Autônomo", "Produtor Rural", "Empresário", "Estudante", "Do Lar", "Aposentado"] }] },
  { number: 8, title: "Setor", fields: [{ key: "sector", label: "Setor", options: ["Não trabalho atualmente", "Comércio", "Indústria", "Construção", "Agricultura", "Serviços", "Outros"] }] },
  { number: 9, title: "Posição/cargo", fields: [{ key: "position", label: "Posição/cargo", options: ["Não trabalho atualmente", "Estagiário", "Administrativa", "Supervisão ou Gerência", "Diretoria (presidência/direção)", "Geral/Superintendente/Proprietário"] }] },
  { number: 10, title: "Amigos ou colegas já matriculares nele:", fields: [{ key: "friendsSeparate", label: "Amigos ou colegas já matriculares nele:", options: ["Muita", "Alguma", "Pouca"] }] },
  { number: 11, title: "Satisfação", fields: [
    { key: "professionalSatisfaction", label: "Sua vida profissional", options: satisfaction },
    { key: "financialSatisfaction", label: "Sua situação financeira", options: satisfaction },
    { key: "socialSatisfaction", label: "Sua vida social (amigos, família, etc.)", options: satisfaction },
  ] },
  { number: 12, title: "Escolaridade dos responsáveis", fields: [
    { key: "motherEducation", label: "Escolaridade da mãe/responsável", options: education },
    { key: "fatherEducation", label: "Escolaridade do pai/responsável", options: education },
  ] },
  { number: 13, title: "Em casa", fields: [
    { key: "internet", label: "Internet para estudar", options: ["Sim", "Não"] },
    { key: "computer", label: "Computador ou notebook", options: ["Não tem", "Tem um", "Tem dois ou mais"] },
  ] },
  { number: 14, title: "Tempo casa-escola", fields: [{ key: "travelTime", label: "Tempo casa-escola", options: ["Menos de 30 minutos", "De 30 minutos a 1 hora", "Mais de 1 hora"] }] },
  { number: 15, title: "Já repetiu algum ano?", fields: [{ key: "repeatedYear", label: "Já repetiu algum ano?", options: ["Não", "Sim, uma vez", "Sim, duas vezes ou mais"] }] },
] as const;
export type SocioeconomicKey = typeof socioeconomicQuestions[number]["fields"][number]["key"];
export type SocioeconomicAnswers = Partial<Record<SocioeconomicKey, number>>;
export const socioeconomicFields = socioeconomicQuestions.flatMap(q => [...q.fields]);
export const socioeconomicSchema = z.record(z.number().int().nonnegative()).superRefine((answers, ctx) => {
  for (const [key, value] of Object.entries(answers)) {
    const field = socioeconomicFields.find(f => f.key === key);
    if (!field || value >= field.options.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: "Resposta socioeconômica inválida" });
  }
}).transform(answers => answers as SocioeconomicAnswers);
export function missingSocioeconomic(answers: SocioeconomicAnswers = {}) {
  return socioeconomicQuestions.filter(q => q.fields.some(f => answers[f.key] === undefined)).map(q => `Socioeconômico: questão ${q.number}`);
}
export function selectedSocioeconomic(answers: SocioeconomicAnswers | undefined, key: SocioeconomicKey, options: readonly string[]) {
  const index = answers?.[key];
  return index === undefined ? "" : options[index] || "";
}
