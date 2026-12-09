import { z } from 'zod';
const income = ['Até R$ 500,00','De R$ 500,01 a R$ 1.000,00','De R$ 1.000,01 a R$ 3.000,00','De R$ 3.000,01 a R$ 6.000,00','De R$ 6.000,01 a R$ 9.000,00','Acima de R$ 9.000,00'];
const education = ['Não estudou ou não completou o 5º ano','Completou o 5º ano, mas não o 9º','Completou o 9º ano, mas não o ensino médio','Completou o ensino médio, mas não a faculdade','Completou a faculdade','Não sei'];
const importance = ['Muita','Alguma','Pouca'];
const satisfaction = ['Muito','Parcialmente','Pouco'];
const yesNo = ['Sim','Não'];
export const socioeconomicQuestions = [
 {number:1,title:'Qual seu Estado civil?',lines:[{key:'marital',label:'Estado civil',options:['Solteiro','Casado','Desquitado','Viúvo','União Informal']}]},
 {number:2,title:'Qual a sua faixa de renda individual?',lines:[{key:'individualIncome',label:'Renda individual',options:income}]},
 {number:3,title:'Qual a sua faixa de renda familiar?',lines:[{key:'familyIncome',label:'Renda familiar',options:income}]},
 {number:4,title:'Está trabalhando?',lines:[{key:'working',label:'Está trabalhando?',options:yesNo}]},
 {number:5,title:'Se estiver trabalhando, está na área do curso?',lines:[{key:'courseWork',label:'Trabalho na área do curso',options:['Sim','Não','Não estou trabalhando']}]},
 {number:6,title:'Qual a importância de cada um dos fatores abaixo na determinação da sua escolha por este Curso?',lines:[
  {key:'factorFriends',label:'Amigos ou colegas já se matricularam nele',options:['Muito','Alguma','Pouca']},
  {key:'factorActivities',label:'Gosto das atividades relacionadas ao curso',options:importance},
  {key:'factorEmployment',label:'Pela oportunidade de emprego',options:importance},
  {key:'factorAvailability',label:'Foi o curso em que consegui me matricular',options:importance}]},
 {number:7,title:'Qual a sua ocupação principal?',lines:[{key:'occupation',label:'Ocupação principal',options:['Funcionário Público','Empregado na iniciativa Privada','Autônomo','Produtor Rural','Empresário','Estudante','Do Lar','Aposentado']}]},
 {number:8,title:'Qual o setor no qual você atua/trabalha?',lines:[{key:'sector',label:'Setor',options:['Não trabalho atualmente','Comércio','Indústria','Construção','Agricultura','Serviços','Outros']}]},
 {number:9,title:'Que tipo de posição ou cargo que você exerce atualmente?',lines:[{key:'position',label:'Posição ou cargo',options:['Não trabalho atualmente','Estagiário','Administrativa','Supervisão ou Gerência','Diretoria (presidência/direção)','Geral/Superintendente/Proprietário']}]},
 {number:10,title:'Amigos ou colegas já matriculares nele:',lines:[{key:'friendsSeparate',label:'Amigos ou colegas já matriculares nele:',options:importance}]},
 {number:11,title:'Você está satisfeito com:',lines:[
  {key:'professionalSatisfaction',label:'Sua vida profissional',options:satisfaction},
  {key:'financialSatisfaction',label:'Sua situação financeira',options:satisfaction},
  {key:'socialSatisfaction',label:'Sua vida social (amigos, família, etc.)',options:satisfaction}]},
 {number:12,title:'Até que série estudaram a sua mãe e o seu pai (ou as pessoas responsáveis por você)?',lines:[{key:'motherEducation',label:'Mãe ou responsável',options:education},{key:'fatherEducation',label:'Pai ou responsável',options:education}]},
 {number:13,title:'Na sua casa tem:',lines:[{key:'internet',label:'Internet (wi-fi ou de celular) que você pode usar para estudar',options:yesNo},{key:'computer',label:'Computador ou notebook',options:['Não tem','Tem um','Tem dois ou mais']}]},
 {number:14,title:'Quanto tempo você vai levar, em média, de casa até a escola?',lines:[{key:'travelTime',label:'Tempo de casa até a escola',options:['Menos de 30 minutos','De 30 minutos a 1 hora','Mais de 1 hora']}]},
 {number:15,title:'Você já repetiu algum ano?',lines:[{key:'repeatedYear',label:'Repetência',options:['Não','Sim, uma vez','Sim, duas vezes ou mais']}]},
] as const;
export type SocioeconomicKey = typeof socioeconomicQuestions[number]['lines'][number]['key'];
export type SocioeconomicAnswers = Partial<Record<SocioeconomicKey, number>>;
export const socioeconomicLines = socioeconomicQuestions.flatMap(q => [...q.lines]);
export const socioeconomicSchema = z.object(Object.fromEntries(socioeconomicLines.map(l => [l.key,z.number().int().min(0).max(l.options.length-1).optional()]))).strict();
export function validateSocioeconomic(answers: unknown, complete = false): SocioeconomicAnswers {
 const parsed = socioeconomicSchema.parse(answers ?? {}) as SocioeconomicAnswers;
 if (complete && missingSocioeconomic(parsed).length) throw new Error('Preencha todas as 15 questões socioeconômicas antes de concluir.');
 return parsed;
}
export function missingSocioeconomic(answers: SocioeconomicAnswers = {}) {
 return socioeconomicLines.filter(l => answers[l.key] === undefined).map(l => l.label);
}
