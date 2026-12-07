import { socioeconomicQuestions, type SocioeconomicAnswers } from "@/lib/socioeconomic";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SocioeconomicForm({ answers, onChange, disabled = false }: {
  answers: SocioeconomicAnswers;
  onChange: (answers: SocioeconomicAnswers) => void;
  disabled?: boolean;
}) {
  return <div className="space-y-6">
    {socioeconomicQuestions.map(question => <section key={question.number} className="border-b border-border pb-5 last:border-0">
      <h4 className="mb-3 font-semibold text-foreground">{question.number}. {question.title}</h4>
      <div className="grid gap-4 md:grid-cols-2">
        {question.fields.map(field => <div key={field.key} className="min-w-0 space-y-2">
          <label id={`socio-label-${field.key}`} className="block text-sm text-foreground">{field.label}</label>
          <Select disabled={disabled} value={answers[field.key] === undefined ? "empty" : String(answers[field.key])} onValueChange={value => {
            const next = { ...answers };
            if (value === "empty") delete next[field.key]; else next[field.key] = Number(value);
            onChange(next);
          }}>
            <SelectTrigger aria-labelledby={`socio-label-${field.key}`} className="h-auto min-h-10 w-full whitespace-normal text-left [&>span]:whitespace-normal"><SelectValue placeholder="Sem resposta" /></SelectTrigger>
            <SelectContent><SelectItem value="empty">Sem resposta</SelectItem>{field.options.map((option, index) => <SelectItem key={option} value={String(index)}>{option}</SelectItem>)}</SelectContent>
          </Select>
        </div>)}
      </div>
    </section>)}
  </div>;
}
