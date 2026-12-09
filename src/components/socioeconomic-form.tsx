import { socioeconomicQuestions, type SocioeconomicAnswers } from '../lib/socioeconomic';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select';
export function SocioeconomicForm({answers, onChange}: {answers: SocioeconomicAnswers; onChange: (answers: SocioeconomicAnswers) => void}) {
 return <section className="space-y-6" aria-label="Questionário socioeconômico">
  {socioeconomicQuestions.map(q => <fieldset key={q.number} className="space-y-3 border-b border-border pb-5">
   <legend className="mb-3 font-semibold text-foreground">{q.number}. {q.title}</legend>
   {q.lines.map(line => <div key={line.key} className="grid items-center gap-2 md:grid-cols-2">
    <label id={`socio-${line.key}`} className="text-sm text-foreground">{line.label} *</label>
    <Select value={answers[line.key] === undefined ? 'empty' : String(answers[line.key])} onValueChange={v => {
     const next = {...answers}; if(v==='empty') delete next[line.key]; else next[line.key]=Number(v); onChange(next);
    }}>
     <SelectTrigger aria-labelledby={`socio-${line.key}`} className="h-auto min-h-10 whitespace-normal text-left"><SelectValue /></SelectTrigger>
     <SelectContent><SelectItem value="empty">Sem resposta</SelectItem>{line.options.map((option,i) => <SelectItem key={option} value={String(i)}>{option}</SelectItem>)}</SelectContent>
    </Select>
   </div>)}
  </fieldset>)}
 </section>;
}
