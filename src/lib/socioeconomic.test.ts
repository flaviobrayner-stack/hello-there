import {describe,it,expect} from 'vitest';
import {socioeconomicQuestions,socioeconomicLines,validateSocioeconomic,missingSocioeconomic} from './socioeconomic';
describe('official socioeconomic questionnaire',()=>{
 it('has 15 questions and 22 independent answers',()=>{expect(socioeconomicQuestions).toHaveLength(15);expect(socioeconomicLines).toHaveLength(22);});
 it('accepts incomplete drafts and legacy missing answers',()=>{expect(validateSocioeconomic(undefined)).toEqual({});expect(validateSocioeconomic({working:1})).toEqual({working:1});});
 for(const q of socioeconomicQuestions)it(`requires every line in question ${q.number} to complete`,()=>{const all=Object.fromEntries(socioeconomicLines.map(l=>[l.key,0]));for(const line of q.lines){const partial={...all};delete partial[line.key];expect(()=>validateSocioeconomic(partial,true)).toThrow('15 questões');}});
 it('requires four course factors and three satisfaction dimensions separately',()=>{expect(socioeconomicQuestions[5]?.lines).toHaveLength(4);expect(socioeconomicQuestions[10]?.lines).toHaveLength(3);expect(socioeconomicQuestions[9]?.lines[0]?.key).toBe('friendsSeparate');});
 it('does not infer missing answers',()=>{expect(missingSocioeconomic({working:1})).toHaveLength(21);});
 it('rejects invalid and unknown answers',()=>{for(const value of [{working:2},{marital:-1},{computer:1.5},{unknown:0}])expect(()=>validateSocioeconomic(value)).toThrow();});
 it('retains exact final-page alternatives',()=>{expect(socioeconomicQuestions[11]?.lines[0]?.options[3]).toBe('Completou o ensino médio, mas não a faculdade');expect(socioeconomicQuestions[12]?.lines[1]?.options).toEqual(['Não tem','Tem um','Tem dois ou mais']);expect(socioeconomicQuestions[13]?.lines[0]?.options).toEqual(['Menos de 30 minutos','De 30 minutos a 1 hora','Mais de 1 hora']);expect(socioeconomicQuestions[14]?.lines[0]?.options).toEqual(['Não','Sim, uma vez','Sim, duas vezes ou mais']);});
});
