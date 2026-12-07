import { Printer } from "lucide-react";
import "./enrollment-document-preview.css";
import { selectedSocioeconomic, type SocioeconomicAnswers, type SocioeconomicKey } from "../lib/socioeconomic";

export type EnrollmentDocumentData = {
  socioeconomic?: SocioeconomicAnswers;
  protocol?: string;
  responsibleStaff?: string;
  yearOfEntry?: string;
  previousClass?: string;
  shift?: string;
  age?: string;
  student?: string;
  socialName?: string;
  cpf?: string;
  rg?: string;
  rgIssuer?: string;
  birth?: string;
  birthplace?: string;
  birthplaceUf?: string;
  sex?: string;
  maritalStatus?: string;
  phone?: string;
  email?: string;
  address?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  cep?: string;
  race?: string;
  pcd?: string;
  pcdType?: string;
  transport?: string;
  transportType?: string;
  schoolOrigin?: string;
  shirtSize?: string;
  bolsaFamilia?: string;
  course?: string;
  quota?: string;
  cotista?: string;
  mother?: string;
  motherCpf?: string;
  motherRg?: string;
  motherRgIssuer?: string;
  motherPhone?: string;
  motherEmail?: string;
  motherOccupation?: string;
  motherWorkplace?: string;
  motherWorkPhone?: string;
  father?: string;
  fatherCpf?: string;
  fatherRg?: string;
  fatherRgIssuer?: string;
  fatherPhone?: string;
  fatherEmail?: string;
  fatherOccupation?: string;
  fatherWorkplace?: string;
  fatherWorkPhone?: string;
  guardian?: string;
  guardianRelation?: string;
  guardianCpf?: string;
  guardianRg?: string;
  guardianRgIssuer?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  guardianAddress?: string;
  guardianOccupation?: string;
  healthInsurance?: string;
  hospital?: string;
  familyHospital?: string;
  allergy?: string;
  allergyDetails?: string;
  medication?: string;
  medicationDetails?: string;
  bloodType?: string;
  rhFactor?: string;
  emergencyContact?: string;
  emergencyName?: string;
  emergencyRelation?: string;
  emergencyUseGuardian?: string;
  healthNotes?: string;
  healthNotesDetails?: string;
  deliveredDocuments?: string[];
};

const HEALTH_OBSERVATION = "Medicamentos";
const SCHOOL_NAME = "Escola Técnica Estadual Maria José Vasconcelos";

const text = (value?: string) => value?.trim() || "";
const normalized = (value?: string) =>
  text(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const sameChoice = (value: string | undefined, choice: string) => normalized(value) === normalized(choice);
const maritalChoice = (value?: string) => {
  const status = normalized(value);
  if (status.startsWith("solteir")) return "Solteiro";
  if (status.startsWith("casad")) return "Casado";
  if (status.startsWith("desquit")) return "Desquitado";
  if (status.startsWith("viuv")) return "Viúvo";
  if (status === "uniao informal") return "União Informal";
  return "";
};
const formatCpf = (value?: string) => {
  const raw = text(value);
  const digits = raw.replace(/\D/g, "");
  return digits.length === 11
    ? digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4")
    : raw;
};
const formatDate = (value?: string) => {
  const raw = text(value);
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : raw;
};

const currentDate = () =>
  new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Recife",
  }).format(new Date());

function splitAddress(address?: string) {
  const raw = text(address);
  if (!raw) return { street: "", number: "", complement: "" };
  const parts = raw.split(",").map((part) => part.trim());
  if (parts.length < 2) return { street: raw, number: "", complement: "" };
  const number = parts[1] || "";
  const isNumber = /^(?:(?:n[ºo°.]{0,2})\s*)?(?:\d+(?:\s*[-/]?\s*[a-z0-9]+)*|s\/n)$/i.test(number);
  if (!isNumber) return { street: raw, number: "", complement: "" };
  return {
    street: parts[0] || "",
    number,
    complement: parts.slice(2).join(", "),
  };
}

function CharacterGrid({ label, value, columns }: { label: string; value: string; columns: number }) {
  const displayValue = value.toLocaleUpperCase("pt-BR");
  const characters = Array.from(displayValue);
  const cellCount = Math.max(columns, Math.ceil(characters.length / columns) * columns);

  return (
    <span
      className="doc2027-char-grid doc2027-field-value"
      data-grid-label={label}
      data-grid-value={displayValue}
      data-grid-columns={columns}
      aria-label={`${label}: ${displayValue}`}
      style={{ "--doc2027-cells": columns } as React.CSSProperties}
    >
      {Array.from({ length: cellCount }, (_, index) => {
        const character = characters[index] || "";
        const isSpace = character === " ";
        return (
          <span
            className={`doc2027-char-cell${isSpace ? " doc2027-char-space" : ""}`}
            data-cell-index={index}
            data-space={isSpace ? "true" : "false"}
            aria-hidden="true"
            key={index}
          >
            {character}
          </span>
        );
      })}
    </span>
  );
}

function Field({
  label,
  children,
  className = "",
  cells,
}: {
  label: string;
  children?: React.ReactNode;
  className?: string;
  cells?: number;
}) {
  const value = typeof children === "string" ? children : "";
  return (
    <div className={`doc2027-field ${cells ? "doc2027-field-cells" : "doc2027-field-box"} ${className}`}>
      <span className="doc2027-field-label">{label}:</span>
      {cells
        ? <CharacterGrid label={label} value={value} columns={cells} />
        : <span className="doc2027-field-value">{value ? value.toLocaleUpperCase("pt-BR") : children || "\u00a0"}</span>}
    </div>
  );
}

function Choice({ label, checked }: { label: string; checked: boolean }) {
  return (
    <span className="doc2027-choice" data-choice={label} data-checked={checked ? "true" : "false"}>
      <span className="doc2027-checkbox" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

function Choices({
  options,
  selected = "",
  className = "",
}: {
  options: readonly string[];
  selected?: string;
  className?: string;
}) {
  return (
    <div className={`doc2027-choices ${className}`}>
      {options.map((option) => (
        <Choice key={option} label={option} checked={sameChoice(selected, option)} />
      ))}
    </div>
  );
}

function ChoiceLine({
  label,
  options,
  selected = "",
}: {
  label: string;
  options: readonly string[];
  selected?: string;
}) {
  return (
    <div className="doc2027-choice-line" data-choice-line={label}>
      <strong>{label}</strong>
      <Choices options={options} selected={selected} />
    </div>
  );
}

function Header({ title, sheet }: { title: string; sheet: string }) {
  return (
    <header className="doc2027-header">
      <img src="/secretaria-educacao.svg" alt="Secretaria de Educação de Pernambuco" />
      <div className="doc2027-header-school">
        <strong>GOVERNO DO ESTADO DE PERNAMBUCO</strong>
        <span>Secretaria de Educação</span>
        <span>{SCHOOL_NAME}</span>
        <b>ENSINO MÉDIO INTEGRADO À EDUCAÇÃO PROFISSIONAL</b>
      </div>
      <span className="doc2027-sheet-number">{sheet}</span>
      <h1>{title}</h1>
      <p>TREINO DA MATRÍCULA 2027</p>
    </header>
  );
}

function SectionTitle({ number, children }: { number: string; children: string }) {
  return <h2 className="doc2027-section"><span>{number}.</span> {children}</h2>;
}

function DocumentLine({ id, label, delivered }: { id: string; label: string; delivered: boolean }) {
  return (
    <div className="doc2027-document" data-document={id} data-checked={delivered ? "true" : "false"}>
      <span className="doc2027-checkbox" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

function Question({
  number,
  title,
  children,
}: {
  number: number;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="doc2027-question" data-question={number}>
      <div className="doc2027-question-title"><strong>{number}.</strong> {title}</div>
      {children}
    </section>
  );
}

function ScaleRow({ label, first = "Muito", selected = "" }: { label: string; first?: string; selected?: string }) {
  return (
    <div className="doc2027-scale-row">
      <span>{label}</span>
      {[first, "Alguma", "Pouca"].map((option) => (
        <Choice key={option} label={option} checked={sameChoice(selected, option)} />
      ))}
    </div>
  );
}

function EducationChoices({ selected = "" }: { selected?: string }) {
  return (
    <Choices
      selected={selected}
      options={[
        "Não estudou ou não completou 5º ano",
        "Completou 5º, mas não 9º",
        "Completou 9º, mas não ensino médio",
        "Completou ensino médio, mas não faculdade",
        "Completou faculdade",
        "Não sei",
      ]}
    />
  );
}

export function EnrollmentDocumentPreview({ data }: { data: EnrollmentDocumentData }) {
  const selection = (key: SocioeconomicKey, options: readonly string[]) => selectedSocioeconomic(data.socioeconomic, key, options);
  const address = splitAddress(data.address);
  const delivered = (type: string) => Boolean(data.deliveredDocuments?.includes(type));
  const guardianRelation = normalized(data.guardianRelation);
  const guardianKind = guardianRelation === "mae"
    ? "Mãe"
    : guardianRelation === "pai"
      ? "Pai"
      : guardianRelation.includes("proprio estudante")
        ? "O próprio estudante (18 anos ou mais)"
        : guardianRelation
          ? "Outra pessoa"
          : "";
  const transportChoice = data.transport === "Não" ? "Não" : "";
  const transportType = data.transportType === "Van" ? "Van/kombi" : text(data.transportType);
  const blood = [text(data.bloodType), text(data.rhFactor)].filter(Boolean).join(" ");
  const quota = data.cotista === "Sim" ? text(data.quota) : data.cotista === "Não" ? "Não cotista" : "";
  const city = text(data.city);

  return (
    <div className="doc2027-preview">
      <div className="doc2027-toolbar">
        <div>
          <strong>Prévia do novo modelo de matrícula 2027</strong>
          <span>Quatro páginas A4: matrícula, verso em branco, socioeconômico e saúde. Campos sem informação cadastrada permanecem em branco.</span>
        </div>
        <button type="button" className="doc2027-print" onClick={() => window.print()}>
          <Printer size={16} /> Imprimir / Salvar PDF
        </button>
      </div>

      <article className="doc2027-sheet doc2027-enrollment" aria-label="Página 1 — Ficha de matrícula">
        <Header title="Ficha de matrícula" sheet="FOLHA 1 — FRENTE" />
        <div className="doc2027-enrollment-meta">
          <span>INSCRIÇÃO Nº <b className="doc2027-field-value">{text(data.protocol).toLocaleUpperCase("pt-BR")}</b></span>
          <span className="doc2027-school-use">USO DA ESCOLA</span>
        </div>

        <SectionTitle number="1">DADOS DO SISTEMA</SectionTitle>
        <Field label="Nome (como no documento)" cells={48}>{text(data.student)}</Field>
        <Field label="Nome social" cells={48}>{text(data.socialName)}</Field>
        <div className="doc2027-grid doc2027-cols-3">
          <Field label="Nº de inscrição" cells={16}>{text(data.protocol)}</Field>
          <Field label="CPF" cells={14}>{formatCpf(data.cpf)}</Field>
          <Field label="Data de nascimento" cells={10}>{formatDate(data.birth)}</Field>
          <Field label="Turno" cells={12}>{text(data.shift)}</Field>
          <Field label="Escola" className="doc2027-span-2">{SCHOOL_NAME}</Field>
          <Field label="Cota">{quota}</Field>
          <Field label="Curso" className="doc2027-span-2">{text(data.course)}</Field>
          <Field label="E-mail cadastrado" className="doc2027-span-2">{text(data.email)}</Field>
          <Field label="Celular cadastrado" cells={15}>{text(data.phone)}</Field>
        </div>

        <SectionTitle number="2">DADOS DO ESTUDANTE</SectionTitle>
        <ChoiceLine label="Sexo:" options={["Masculino", "Feminino"]} selected={text(data.sex)} />
        <ChoiceLine
          label="Cor ou raça:"
          options={["Branca", "Preta", "Parda", "Amarela", "Indígena", "Não declarada"]}
          selected={text(data.race)}
        />
        <div className="doc2027-grid doc2027-cols-2">
          <Field label="Responsável I" cells={26}>{text(data.mother)}</Field>
          <Field label="Profissão do responsável I">{text(data.motherOccupation)}</Field>
          <Field label="Responsável II" cells={26}>{text(data.father)}</Field>
          <Field label="Profissão do responsável II">{text(data.fatherOccupation)}</Field>
        </div>
        <ChoiceLine label="Nacionalidade:" options={["Brasileira", "Estrangeira"]} />
        <Field label="Se estrangeira, informe o país" cells={24} />
        <div className="doc2027-grid doc2027-cols-2">
          <Field label="Município de nascimento" cells={24}>{text(data.birthplace)}</Field>
          <Field label="UF" cells={2}>{text(data.birthplaceUf)}</Field>
        </div>
        <ChoiceLine
          label="Tem deficiência, transtorno ou altas habilidades?"
          options={["Não", "Sim"]}
          selected={text(data.pcd)}
        />
        <Choices
          className="doc2027-disabilities"
          options={[
            "Cegueira", "Baixa visão", "Surdez", "Deficiência auditiva", "Surdocegueira",
            "Deficiência física", "Deficiência intelectual", "Deficiência múltipla", "Autismo",
            "Síndrome de Asperger", "Síndrome de Rett", "Transtorno desintegrativo",
            "Altas habilidades", "Síndrome de Down", "Transt. globais do desenvolv.",
          ]}
          selected={data.pcd === "Sim" ? text(data.pcdType) : ""}
        />

        <SectionTitle number="3">ENDEREÇO E CONTATO</SectionTitle>
        <div className="doc2027-grid doc2027-cols-3">
          <Field label="CEP" cells={9}>{text(data.cep)}</Field>
          <Field label="Número" cells={8}>{address.number}</Field>
          <Field label="Complemento">{address.complement}</Field>
        </div>
        <Field label="Rua/Avenida (sem número)">{address.street}</Field>
        <div className="doc2027-grid doc2027-cols-2">
          <Field label="Bairro" cells={24}>{text(data.neighborhood)}</Field>
          <Field label="Telefone de contato" cells={15}>{text(data.phone)}</Field>
          <Field label="Município" cells={24}>{city}</Field>
          <Field label="UF" cells={2}>{text(data.state)}</Field>
        </div>
        <ChoiceLine label="Zona:" options={["Urbana", "Rural"]} />

        <SectionTitle number="4">RESPONSÁVEL, ESCOLARIZAÇÃO E TRANSPORTE</SectionTitle>
        <ChoiceLine
          label="Responsável:"
          options={["Pai", "Mãe", "Outra pessoa", "O próprio estudante (18 anos ou mais)"]}
          selected={guardianKind}
        />
        <Field label="Nome do responsável, se outra pessoa" cells={48}>
          {guardianKind === "Outra pessoa" ? text(data.guardian) : ""}
        </Field>
        <ChoiceLine label="Recebe escolarização em outro espaço?" options={["Não", "Em hospital", "Em domicílio"]} />
        <ChoiceLine label="Usa transporte escolar público?" options={["Não", "Sim do estado", "Sim da prefeitura"]} selected={transportChoice} />
        <div className="doc2027-transport-label">Meio de transporte:</div>
        <Choices
          className="doc2027-transport-options"
          selected={transportType}
          options={[
            "Van/kombi", "Micro-ônibus", "Ônibus", "Bicicleta", "Tração animal", "Outro rodoviário",
            "Barco até 5", "Barco 5 a 15", "Barco 15 a 35", "Barco acima de 35", "Trem/metrô",
          ]}
        />

        <SectionTitle number="5">DOCUMENTOS (A ESCOLA MARCA)</SectionTitle>
        <div className="doc2027-documents">
          <DocumentLine id="documento_foto" label="Documento oficial com foto" delivered={delivered("rg_cpf_estudante")} />
          <DocumentLine id="cpf" label="CPF" delivered={delivered("rg_cpf_estudante")} />
          <DocumentLine id="certidao" label="Certidão de nascimento" delivered={delivered("certidao_nascimento")} />
          <DocumentLine id="fotos" label="2 fotos 3x4" delivered={delivered("duas_fotos_3x4")} />
          <DocumentLine id="residencia" label="Comprovante de residência com CEP" delivered={delivered("comprovante_residencia")} />
          <DocumentLine id="vacinacao" label="Cartão de vacinação" delivered={delivered("cartao_vacina")} />
          <DocumentLine id="historico" label="Histórico escolar (ou declaração de conclusão do 9º ano)" delivered={delivered("ficha_18")} />
        </div>
        <div className="doc2027-signatures">
          <div>
            <span>Assinatura do responsável/estudante maior</span>
            <small>Data: <CharacterGrid label="Data da assinatura do responsável" value="" columns={10} /></small>
          </div>
          <div>
            <span>Assinatura do(a) servidor(a) da escola</span>
            <small>Data: <CharacterGrid label="Data da assinatura do servidor" value="" columns={10} /></small>
          </div>
        </div>
      </article>

      <article className="doc2027-sheet doc2027-blank" aria-label="Página 2 — Verso em branco" />

      <article className="doc2027-sheet doc2027-socioeconomic" aria-label="Página 3 — Questionário socioeconômico">
        <Header title="Questionário socioeconômico" sheet="FOLHA 3" />
        <div className="doc2027-student-strip">
          <Field label="Nome do estudante" cells={40}>{text(data.student)}</Field>
          <Field label="Nº de inscrição" cells={16}>{text(data.protocol)}</Field>
        </div>

        <Question number={1} title="Estado civil">
          <Choices options={["Solteiro", "Casado", "Desquitado", "Viúvo", "União Informal"]} selected={data.socioeconomic ? selection("marital", ["Solteiro", "Casado", "Desquitado", "Viúvo", "União Informal"]) : maritalChoice(data.maritalStatus)} />
        </Question>
        <Question number={2} title="Faixa de renda individual">
          <Choices options={["Até R$500", "R$500,01–1.000", "R$1.000,01–3.000", "R$3.000,01–6.000", "R$6.000,01–9.000", "Acima de R$9.000"]} selected={selection("individualIncome", ["Até R$500", "R$500,01–1.000", "R$1.000,01–3.000", "R$3.000,01–6.000", "R$6.000,01–9.000", "Acima de R$9.000"])} />
        </Question>
        <Question number={3} title="Faixa de renda familiar">
          <Choices options={["Até R$500", "R$500,01–1.000", "R$1.000,01–3.000", "R$3.000,01–6.000", "R$6.000,01–9.000", "Acima de R$9.000"]} selected={selection("familyIncome", ["Até R$500", "R$500,01–1.000", "R$1.000,01–3.000", "R$3.000,01–6.000", "R$6.000,01–9.000", "Acima de R$9.000"])} />
        </Question>
        <Question number={4} title="Está trabalhando?"><Choices options={["Sim", "Não"]} selected={selection("working", ["Sim", "Não"])} /></Question>
        <Question number={5} title="Se estiver trabalhando, está na área do curso?">
          <Choices options={["Sim", "Não", "Não estou trabalhando"]} selected={selection("courseWork", ["Sim", "Não", "Não estou trabalhando"])} />
        </Question>
        <Question number={6} title="Que importância os fatores abaixo tiveram na escolha do curso?">
          <div className="doc2027-scale-table">
            <ScaleRow label="Amigos/colegas já se matricularam nele" selected={selection("factorFriends", ["Muito", "Alguma", "Pouca"])} />
            <ScaleRow label="Gosto das atividades relacionadas ao curso" first="Muita" selected={selection("factorActivities", ["Muita", "Alguma", "Pouca"])} />
            <ScaleRow label="Pela oportunidade de emprego" selected={selection("factorEmployment", ["Muito", "Alguma", "Pouca"])} />
            <ScaleRow label="Foi o curso em que consegui me matricular" selected={selection("factorAvailability", ["Muito", "Alguma", "Pouca"])} />
          </div>
        </Question>
        <Question number={7} title="Ocupação principal">
          <Choices options={["Funcionário Público", "Empregado na iniciativa Privada", "Autônomo", "Produtor Rural", "Empresário", "Estudante", "Do Lar", "Aposentado"]} selected={selection("occupation", ["Funcionário Público", "Empregado na iniciativa Privada", "Autônomo", "Produtor Rural", "Empresário", "Estudante", "Do Lar", "Aposentado"])} />
        </Question>
        <Question number={8} title="Setor">
          <Choices options={["Não trabalho atualmente", "Comércio", "Indústria", "Construção", "Agricultura", "Serviços", "Outros"]} selected={selection("sector", ["Não trabalho atualmente", "Comércio", "Indústria", "Construção", "Agricultura", "Serviços", "Outros"])} />
        </Question>
        <Question number={9} title="Posição/cargo">
          <Choices options={["Não trabalho atualmente", "Estagiário", "Administrativa", "Supervisão ou Gerência", "Diretoria (presidência/direção)", "Geral/Superintendente/Proprietário"]} selected={selection("position", ["Não trabalho atualmente", "Estagiário", "Administrativa", "Supervisão ou Gerência", "Diretoria (presidência/direção)", "Geral/Superintendente/Proprietário"])} />
        </Question>
        <Question number={10} title="Amigos ou colegas já matriculares nele">
          <Choices options={["Muita", "Alguma", "Pouca"]} selected={selection("friendsSeparate", ["Muita", "Alguma", "Pouca"])} />
        </Question>
        <Question number={11} title="Quanto você está satisfeito com os aspectos abaixo?">
          <div className="doc2027-scale-table doc2027-satisfaction">
            {["Sua vida profissional", "Sua situação financeira", "Sua vida social (amigos, família etc.)"].map((label, index) => (
              <div className="doc2027-scale-row" key={label}>
                <span>{label}</span>
                {["Muito", "Parcialmente", "Pouco"].map((option) => <Choice key={option} label={option} checked={sameChoice(selection((["professionalSatisfaction", "financialSatisfaction", "socialSatisfaction"] as const)[index] ?? "professionalSatisfaction", ["Muito", "Parcialmente", "Pouco"]), option)} />)}
              </div>
            ))}
          </div>
        </Question>
        <Question number={12} title="Escolaridade da mãe e do pai/responsáveis">
          <div className="doc2027-education-row"><strong>Mãe/responsável:</strong><EducationChoices selected={selection("motherEducation", ["Não estudou ou não completou 5º ano", "Completou 5º, mas não 9º", "Completou 9º, mas não ensino médio", "Completou ensino médio, mas não faculdade", "Completou faculdade", "Não sei"])} /></div>
          <div className="doc2027-education-row"><strong>Pai/responsável:</strong><EducationChoices selected={selection("fatherEducation", ["Não estudou ou não completou 5º ano", "Completou 5º, mas não 9º", "Completou 9º, mas não ensino médio", "Completou ensino médio, mas não faculdade", "Completou faculdade", "Não sei"])} /></div>
        </Question>
        <Question number={13} title="Em casa">
          <ChoiceLine label="Tem internet (wi-fi ou celular) que pode usar para estudar?" options={["Sim", "Não"]} selected={selection("internet", ["Sim", "Não"])} />
          <ChoiceLine label="Tem computador/notebook?" options={["Não tem", "Tem um", "Tem dois ou mais"]} selected={selection("computer", ["Não tem", "Tem um", "Tem dois ou mais"])} />
        </Question>
        <Question number={14} title="Tempo de casa até a escola">
          <Choices options={["Menos de 30 min", "De 30 min a 1 hora", "Mais de 1 hora"]} selected={selection("travelTime", ["Menos de 30 min", "De 30 min a 1 hora", "Mais de 1 hora"])} />
        </Question>
        <Question number={15} title="Já repetiu algum ano?">
          <Choices options={["Não", "Sim, uma vez", "Sim, duas vezes ou mais"]} selected={selection("repeatedYear", ["Não", "Sim, uma vez", "Sim, duas vezes ou mais"])} />
        </Question>

        <section className="doc2027-school-conference">
          <h2>PARA USO DA ESCOLA</h2>
          <div className="doc2027-school-registration">
            <Field label="Matrícula registrada no sistema em" cells={10} />
            <Field label="Registrado por" cells={36} />
          </div>
          <span>Conferência da cota:</span>
          <Choice label="Comprovada" checked={false} />
          <Choice label="Não comprovada" checked={false} />
        </section>
      </article>

      <article className="doc2027-sheet doc2027-health" aria-label="Página 4 — Ficha de saúde do(a) estudante">
        <Header title="Ficha de saúde do(a) estudante" sheet="FOLHA 4" />
        <p className="doc2027-health-notice">Esta folha fica guardada na escola. Os dados de saúde não entram no sistema.</p>

        <SectionTitle number="1">ESTUDANTE</SectionTitle>
        <Field label="Escola">{SCHOOL_NAME}</Field>
        <div className="doc2027-grid doc2027-cols-2">
          <Field label="Nº de inscrição" cells={16}>{text(data.protocol)}</Field>
          <Field label="Data de nascimento" cells={10}>{formatDate(data.birth)}</Field>
        </div>
        <Field label="Nome" cells={48}>{text(data.student)}</Field>
        <div className="doc2027-grid doc2027-cols-2">
          <div className="doc2027-health-sex"><strong>Sexo:</strong><Choice label="M" checked={sameChoice(data.sex, "Masculino")} /><Choice label="F" checked={sameChoice(data.sex, "Feminino")} /></div>
          <Field label="Fone" cells={15}>{text(data.phone)}</Field>
        </div>

        <SectionTitle number="2">DADOS MÉDICOS</SectionTitle>
        <ChoiceLine label="Seguro saúde:" options={["Sim", "Não"]} selected={text(data.healthInsurance)} />
        <Field label="Médico credenciado" />
        <Field label="Hospital credenciado">{text(data.hospital)}</Field>
        <Field label="Hospital indicado pela família">{text(data.familyHospital)}</Field>
        <ChoiceLine label="Alergia medicamentosa:" options={["Sim", "Não"]} selected={text(data.allergy)} />
        <Field label="Qual">{text(data.allergyDetails)}</Field>
        <ChoiceLine label="Medicação controlada:" options={["Sim", "Não"]} selected={text(data.medication)} />
        <Field label="Qual">{text(data.medicationDetails)}</Field>
        <Field label="Tipo sanguíneo" cells={10}>{blood}</Field>
        <Field label="Contato de emergência (nome)" cells={40}>{text(data.emergencyName)}</Field>
        <div className="doc2027-grid doc2027-cols-2">
          <Field label="Parentesco" cells={20}>{text(data.emergencyRelation)}</Field>
          <Field label="Fone" cells={15}>{text(data.emergencyContact)}</Field>
        </div>
        <ChoiceLine
          label="Existe algum dado de saúde que deve ser informado à escola?"
          options={["Sim", "Não"]}
          selected={text(data.healthNotes)}
        />
        <Field label="Qual">{text(data.healthNotesDetails)}</Field>
        <div className="doc2027-health-observation">
          <strong>Observação:</strong>
          <p>{HEALTH_OBSERVATION}</p>
        </div>
        <div className="doc2027-health-date">
          <Field label="Cidade" cells={24}>{city}</Field>
          <Field label="Data" cells={24}>{currentDate()}</Field>
        </div>
        <div className="doc2027-health-signature">Assinatura do(a) responsável</div>
      </article>
    </div>
  );
}
