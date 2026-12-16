import { Printer } from "lucide-react";

export type EnrollmentDocumentData = {
  enrollmentDate?: string;
  protocol?: string; responsibleStaff?: string; yearOfEntry?: string; previousClass?: string; shift?: string; age?: string; 
  student?: string; socialName?: string; cpf?: string; rg?: string; rgIssuer?: string;
  birth?: string; birthplace?: string; birthplaceUf?: string; sex?: string; maritalStatus?: string; phone?: string; email?: string;
  address?: string; residenceNumber?: string; neighborhood?: string; city?: string; state?: string; cep?: string;
  race?: string; pcd?: string; pcdType?: string; transport?: string; transportType?: string;
  schoolOrigin?: string; shirtSize?: string; bolsaFamilia?: string; course?: string;
  quota?: string; cotista?: string; mother?: string; motherCpf?: string; motherRg?: string; motherRgIssuer?: string; motherPhone?: string; motherEmail?: string; motherOccupation?: string; motherWorkplace?: string; motherWorkPhone?: string; father?: string; fatherCpf?: string; fatherRg?: string; fatherRgIssuer?: string; fatherPhone?: string; fatherEmail?: string; fatherOccupation?: string; fatherWorkplace?: string; fatherWorkPhone?: string; guardian?: string;
  guardianRelation?: string; guardianCpf?: string; guardianRg?: string; guardianRgIssuer?: string; guardianPhone?: string; guardianEmail?: string; guardianAddress?: string; guardianOccupation?: string; healthInsurance?: string; hospital?: string;
  familyHospital?: string; allergy?: string; allergyDetails?: string; medication?: string;
  medicationDetails?: string; bloodType?: string; rhFactor?: string; emergencyContact?: string;
  emergencyName?: string; emergencyRelation?: string; emergencyUseGuardian?: string; healthNotes?: string; healthNotesDetails?: string;
  deliveredDocuments?: string[];
};
const val = (value?: string) => value?.trim() || "Não Informado";
const formatCpf = (value?: string) => {
  const raw = value?.trim() || "";
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 11) return val(value);
  return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
};
const yesNo = (value?: string) => value?.trim() || "Não Informado";
const datePt = (value?: string) => {
  if (!value?.trim()) return "Não Informado";
  const parts = value.split("-");
  return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : value;
};
const currentDate = () => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "America/Recife" }).format(new Date());
const formatEnrollmentDate = (value?: string) => {
  const raw = value?.trim();
  if (!raw) return currentDate();
  const localized = raw.slice(0, 10);
  if (
    localized.length === 10 &&
    localized[2] === "/" &&
    localized[5] === "/"
  ) return localized;
  const iso = raw.slice(0, 10);
  if (
    iso.length === 10 &&
    iso[4] === "-" &&
    iso[7] === "-"
  ) return datePt(iso);
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime())
    ? raw
    : new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "America/Recife" }).format(parsed);
};
function F({ label, children }: { label: string; children?: React.ReactNode }) {
  return <div className="ficha-field"><b>{label}:</b> {children || "________________________________"}</div>;
}
function Header({ title }: { title: string }) {
  return <><img className="ficha-logo" src="/secretaria-educacao.svg" alt="Secretaria de Educação de Pernambuco"/><div className="ficha-school">ENSINO MÉDIO INTEGRADO À EDUCAÇÃO PROFISSIONAL<br/>Escola Técnica Estadual Maria José Vasconcelos</div><h2 className="ficha-title">{title}</h2></>;
}
export function EnrollmentDocumentPreview({ data, onStatePrint }: { data: EnrollmentDocumentData; onStatePrint?: () => void }) {

  const student = val(data.student);
  const city = "Bezerros";
  const enrollmentDate = formatEnrollmentDate(data.enrollmentDate);
  const documentDelivered = (type: string | undefined) => type && data.deliveredDocuments?.includes(type) ? "X" : " ";
  return <div className="ficha-preview">
    <style>{".ficha-preview{font-family:'Times New Roman',Times,serif;color:#111827;font-size:14px;line-height:1.25}.ficha-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;padding:14px;border:1px solid #dbe3ee;border-radius:12px;background:#f8fafc}.ficha-print{display:flex;align-items:center;gap:8px;background:#123d76;color:white;border:0;border-radius:9px;padding:10px 14px;font-weight:700;cursor:pointer}.ficha-state-pdf{display:none;width:100%;height:297mm;border:0}@media print{.ficha-state-pdf{display:block!important;break-before:page!important;page-break-before:always!important;break-after:auto!important;page-break-after:auto!important}}.ficha-paper{background:white;border:1px solid #d1d5db;box-shadow:0 8px 28px #0f172a0d;margin:0 auto 18px;padding:26px 30px;max-width:820px;min-height:1000px}.ficha-enrollment{position:relative}.ficha-photo-box{position:absolute;top:24px;right:30px;width:90px;height:120px;border:1.5px solid #111827;display:flex;align-items:center;justify-content:center;text-align:center;font-size:10px;font-weight:700;line-height:1.4;background:#fff}.ficha-photo-box span{display:block}.ficha-photo-box small{font-size:8px;font-weight:400}.ficha-logo{width:210px;display:block;margin:0 auto 8px}.ficha-school{text-align:center;font-weight:700;font-size:14px}.ficha-title{text-align:center;text-transform:uppercase;font-weight:800;font-size:20px;margin:10px 0}.ficha-section{text-align:center;text-transform:uppercase;font-weight:800;font-size:14px;border-bottom:1px solid #111827;padding:3px;margin:7px 0 4px}.ficha-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}.ficha-two{display:grid;grid-template-columns:1fr 1fr;gap:18px}.ficha-two .ficha-logo{width:150px}.ficha-two .ficha-title{font-size:12px}.ficha-landscape{page:fichaLandscape}.ficha-field{font-size:14px;margin:3px 0;overflow-wrap:anywhere}.ficha-rule{height:20px;border-bottom:1px solid #4b5563}.ficha-sign{border-top:1px solid #111827;text-align:center;max-width:420px;margin:45px auto 0;padding-top:5px}.ficha-small{font-size:9px;line-height:1.4}.ficha-list{padding-left:20px}.ficha-list li{margin:5px 0}.ficha-check{display:inline-block;border:1px solid #111827;width:9px;height:9px;margin-right:5px}.ficha-callout{border:1px solid #9ca3af;padding:9px;margin:12px 0}.ficha-legal{font-size:10px;line-height:1.55;text-align:justify}.ficha-center{text-align:center;margin-top:20px}.ficha-enrollment-signatures{margin-top:1.5em}.ficha-enrollment-date{text-align:center;margin:0 0 3em 0}.ficha-responsible-sign{display:flex;justify-content:center;margin-bottom:2em}.ficha-responsible-sign .ficha-sign{width:55%;max-width:none;margin:0}.ficha-school-signatures{display:grid;grid-template-columns:1fr 1fr;gap:2em}.ficha-school-signatures .ficha-sign{width:100%;max-width:none;margin:0}@media print{@page{size:A4 portrait;margin:6mm}@page fichaLandscape{size:A4 landscape;margin:7mm}body *{visibility:hidden!important}.ficha-preview,.ficha-preview *{visibility:visible!important}html,body,#root{margin:0!important;padding:0!important;height:auto!important;min-height:0!important;overflow:visible!important}.pdf-print-modal{position:absolute!important;inset:0 auto auto 0!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;background:#fff!important;padding:0!important;margin:0!important}.pdf-print-modal>div{position:static!important;margin:0!important;width:100%!important;max-width:none!important;padding:0!important;overflow:visible!important;box-shadow:none!important;border-radius:0!important}.pdf-print-modal>div>div:first-child{display:none!important}.ficha-preview{position:static!important;width:100%!important;margin:0!important;padding:0!important;background:#fff!important;font-family:Arial,Helvetica,sans-serif!important}.ficha-toolbar{display:none!important}.ficha-paper{box-sizing:border-box!important;box-shadow:none!important;border:0!important;margin:0!important;padding:0!important;max-width:none!important;min-height:0!important;break-after:page!important;page-break-after:always!important;break-before:auto!important;page-break-before:auto!important}.ficha-paper:last-child{break-after:auto!important;page-break-after:auto!important}.ficha-blank-page{height:285mm!important;max-height:285mm!important;break-after:page!important;page-break-after:always!important}.ficha-enrollment{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:9px!important;line-height:1.12!important;break-after:page!important;page-break-after:always!important}.ficha-enrollment .ficha-logo{width:115px!important;margin:0 auto 2px!important}.ficha-enrollment .ficha-school{font-size:9px!important;line-height:1.15!important}.ficha-enrollment .ficha-title{font-size:12px!important;margin:3px 0!important}.ficha-enrollment .ficha-photo-box{top:5px!important;right:2px!important;width:48px!important;height:64px!important;font-size:7px!important}.ficha-enrollment .ficha-section{font-size:8px!important;padding:2px!important;margin:4px 0 2px!important}.ficha-enrollment .ficha-grid{grid-template-columns:1fr 1fr!important;gap:0 8px!important}.ficha-enrollment .ficha-field{font-size:8.5px!important;line-height:1.12!important;margin:1.4px 0!important;overflow-wrap:anywhere!important}.ficha-enrollment .ficha-signatures{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;margin-top:8px!important}.ficha-enrollment .ficha-sign{font-size:7.5px!important;margin:10px 0 0!important;padding-top:3px!important;max-width:none!important}.ficha-enrollment .ficha-center{font-size:8px!important;margin-top:5px!important;margin-bottom:2em!important}.ficha-paper:nth-of-type(2){height:285mm!important;max-height:285mm!important;overflow:hidden!important;padding-top:2mm!important}.ficha-paper:nth-of-type(2) .ficha-logo{width:120px!important}.ficha-paper:nth-of-type(2) .ficha-title{font-size:14px!important;margin:5px 0!important}.ficha-paper:nth-of-type(2) .ficha-rule{height:8.2mm!important}.ficha-landscape{page:fichaLandscape!important;height:196mm!important;max-height:196mm!important;overflow:hidden!important;break-before:page!important;page-break-before:always!important;break-after:page!important;page-break-after:always!important}.ficha-two{position:relative!important;display:grid!important;grid-template-columns:1fr 1fr!important;gap:8mm!important}.ficha-landscape .ficha-two:after{content:'';position:absolute;top:0;bottom:0;left:50%;border-left:1px dashed #64748b;pointer-events:none}.ficha-landscape .ficha-two:before{content:'PONTILHADO PARA CORTE';position:absolute;z-index:1;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-90deg);background:#fff;padding:2px 5px;font-size:7px;letter-spacing:1px;color:#475569;white-space:nowrap}.ficha-two .ficha-logo{width:145px!important}.ficha-two .ficha-school{font-size:10px!important}.ficha-two .ficha-title{font-size:13px!important;margin:5px 0!important}.ficha-two .ficha-field{font-size:10px!important;line-height:1.2!important;margin:3px 0!important}.ficha-two .ficha-section{font-size:10px!important;margin:5px 0!important;padding:3px!important}.ficha-two .ficha-list{padding-left:17px!important}.ficha-two .ficha-list li{font-size:9.5px!important;line-height:1.2!important;margin:3px 0!important}.ficha-two .ficha-small{font-size:8px!important;line-height:1.2!important}.ficha-two .ficha-sign{font-size:9px!important;margin-top:12px!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-title{font-size:15px!important;margin:7px 0!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-school{font-size:11px!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-logo{width:150px!important;margin-bottom:4px!important}.ficha-health{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:11px!important;line-height:1.25!important}.ficha-health .ficha-field{font-size:10.5px!important;margin:3px 0!important;line-height:1.2!important}.ficha-health .ficha-section{font-size:11px!important;margin:6px 0 3px!important;padding:3px!important}.ficha-image-consent{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:11px!important;line-height:1.3!important}.ficha-image-consent .ficha-legal{font-size:10.5px!important;line-height:1.3!important;margin:8px 0!important}.ficha-image-consent .ficha-field{font-size:10.5px!important;margin:4px 0!important}.ficha-image-consent .ficha-sign{margin-top:15px!important}.ficha-term,.ficha-term{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:12px!important;line-height:1.35!important;break-after:page!important;page-break-after:always!important}.ficha-term .ficha-legal,.ficha-term .ficha-legal{font-size:11.5px!important;line-height:1.35!important;margin:10px 0!important}.ficha-term .ficha-list li{font-size:11px!important;line-height:1.3!important;margin:7px 0!important}.ficha-term .ficha-title,.ficha-term .ficha-title{font-size:16px!important}.ficha-term .ficha-sign,.ficha-term .ficha-sign{margin-top:18px!important}.ficha-preview,.ficha-preview *{font-family:'Times New Roman',Times,serif!important}.ficha-preview{font-size:14px!important;line-height:1.2!important}.ficha-title{font-size:20px!important;line-height:1.08!important}.ficha-school{font-size:14px!important;line-height:1.15!important}.ficha-field{font-size:14px!important;line-height:1.15!important;margin:2px 0!important}.ficha-section{font-size:14px!important;line-height:1.1!important;margin:5px 0 3px!important;padding:2px!important}.ficha-legal{font-size:14px!important;line-height:1.2!important;text-align:justify}.ficha-small{font-size:12px!important;line-height:1.15!important}.ficha-list li{font-size:14px!important;line-height:1.15!important;margin:3px 0!important}.ficha-paper{padding:5mm!important;min-height:0!important}.ficha-health,.ficha-image-consent,.ficha-term{height:auto!important;max-height:none!important;overflow:visible!important}.ficha-enrollment{height:auto!important;max-height:none!important;overflow:visible!important}.ficha-blank-page{height:285mm!important;max-height:285mm!important;overflow:hidden!important}.ficha-enrollment .ficha-field{font-size:14px!important;line-height:1.05!important;margin:1px 0!important}.ficha-enrollment .ficha-section{font-size:14px!important;margin:3px 0 1px!important;padding:1px!important}.ficha-enrollment .ficha-school{font-size:12px!important}.ficha-enrollment .ficha-title{font-size:20px!important;margin:2px 0 1em!important}.ficha-enrollment .ficha-logo{width:100px!important;margin:0 auto 1px!important}.ficha-enrollment .ficha-grid{gap:0 6px!important}.ficha-enrollment .ficha-photo-box{top:2px!important;right:2px!important;width:42px!important;height:56px!important;font-size:9px!important}.ficha-enrollment .ficha-sign{font-size:12px!important;margin-top:0!important}.ficha-enrollment .ficha-center{font-size:14px!important}.ficha-two .ficha-title{font-size:20px!important}.ficha-two .ficha-field,.ficha-two .ficha-list li{font-size:14px!important;line-height:1.12!important}.ficha-two .ficha-school{font-size:12px!important}.ficha-two .ficha-sign{font-size:12px!important;margin-top:10px!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-title{font-size:20px!important;margin:5px 0!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-logo{width:130px!important;margin-bottom:2px!important}.ficha-paper:nth-of-type(2) .ficha-rule{height:8.5mm!important}.ficha-health .ficha-field,.ficha-image-consent .ficha-field{font-size:14px!important;margin:2px 0!important}.ficha-health .ficha-section,.ficha-image-consent .ficha-section{font-size:14px!important;margin:4px 0 2px!important}.ficha-term .ficha-legal{font-size:14px!important;line-height:1.2!important;margin:5px 0!important}.ficha-term .ficha-list li{font-size:14px!important;line-height:1.15!important;margin:4px 0!important}.ficha-term .ficha-title{font-size:20px!important}.ficha-term .ficha-sign{margin-top:12px!important}}"} </style><style>{`.ficha-term .ficha-term-intro, .ficha-term .ficha-term-lgpd { font-size: 14px; line-height: 1.5; } .ficha-term .ficha-term-date { margin-top: 2em; } .ficha-term .ficha-term-signature { margin-top: 2em; } .ficha-term .ficha-term-note { margin-top: 2em; } @media print { .ficha-term .ficha-term-intro, .ficha-term .ficha-term-lgpd { font-size: 14px !important; line-height: 1.5 !important; } .ficha-term .ficha-term-date { margin-top: 2em !important; } .ficha-term .ficha-term-signature { margin-top: 2em !important; } .ficha-term .ficha-term-note { margin-top: 2em !important; } }`}</style><style>{`@media print { .ficha-image-consent .ficha-school { margin-bottom: 2em !important; } .ficha-image-consent .ficha-title { margin-top: 0 !important; margin-bottom: 2em !important; } .ficha-image-consent .ficha-legal { font-size: 14px !important; line-height: 1.2 !important; } .ficha-image-consent .ficha-consent-intro { margin-top: 0 !important; } .ficha-image-consent .ficha-consent-date { margin-top: 0 !important; margin-bottom: 2em !important; } .ficha-image-consent .ficha-consent-signature { margin-top: 2em !important; } .ficha-image-consent .ficha-consent-summary { margin-top: 2em !important; } }`}</style>
    <style>{`
      .ficha-term .ficha-term-date { font-size: 16px !important; }
      .ficha-term .ficha-term-signature { margin-top: 3em !important; }
      .ficha-term .ficha-term-note { margin-top: 5em !important; }
      @media print {
        .ficha-term .ficha-term-date { font-size: 16px !important; }
        .ficha-term .ficha-term-signature { margin-top: 3em !important; }
        .ficha-term .ficha-term-note { margin-top: 5em !important; }
      }
    `}</style>
    <style>{`
      .ficha-health .ficha-title { margin-bottom: 2em !important; }
      .ficha-health .ficha-title + .ficha-field { font-size: 18px !important; }
      .ficha-image-consent .ficha-consent-date { font-size: 18px !important; }
      .ficha-image-consent .ficha-consent-signature { margin-top: 4em !important; }
      @media print {
        .ficha-health .ficha-title { margin-bottom: 2em !important; }
        .ficha-health .ficha-title + .ficha-field { font-size: 18px !important; }
        .ficha-image-consent .ficha-consent-date { font-size: 18px !important; }
        .ficha-image-consent .ficha-consent-signature { margin-top: 4em !important; }
      }
    `}</style>
    <div className="ficha-toolbar"><div><strong>Prévia dos documentos oficiais</strong><div className="text-xs text-slate-500">Modelo baseado no PDF anexado. Campos sem dados são preenchidos com “Não Informado”.</div></div><button className="ficha-print" type="button" onClick={() => { const choice = window.prompt("Qual modelo deseja imprimir?\n\nDigite 1 para ETEMJV (impressão atual).\nDigite 2 para ESTADO (ficha oficial do Estado).\n\nCancelar para sair."); const normalized = choice?.trim(); if (normalized === "1") { const preview = document.querySelector(".ficha-preview"); if (!preview) { window.alert("Não foi possível localizar a ficha ETEMJV para impressão. Feche e abra a prévia novamente."); return; } const images = Array.from(preview.querySelectorAll("img")); const ready = Promise.all(images.map((img) => img.complete ? Promise.resolve() : new Promise<void>((resolve) => { img.addEventListener("load", () => resolve(), { once: true }); img.addEventListener("error", () => resolve(), { once: true }); }))); void ready.then(() => document.fonts?.ready).then(() => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))).then(() => { const afterPrint = () => window.removeEventListener("afterprint", afterPrint); window.addEventListener("afterprint", afterPrint, { once: true }); document.querySelectorAll<HTMLElement>(".ficha-current-date").forEach((element) => { const place = element.dataset["dateCity"]?.trim(); element.textContent = place ? `${place}, ${enrollmentDate}` : currentDate(); }); window.print(); }); } else if (normalized === "2") { onStatePrint?.(); } else if (choice !== null) { window.alert("Opção inválida. Digite 1 para ETEMJV ou 2 para ESTADO."); } }}><Printer size={16}/> Imprimir / Salvar PDF</button></div>
    <article className="ficha-paper ficha-enrollment"><div className="ficha-photo-box" aria-label="Espaço para foto 3 por 4 do estudante"><span>FOTO<br/>3×4<br/><small>do(a) estudante</small></span></div><Header title="Ficha de matrícula"/><div className="ficha-grid"><F label="Nº de matrícula">{val(data.protocol)}</F><F label="Responsável pela matrícula">{val(data.responsibleStaff)}</F><F label="Curso">{val(data.course)}</F><F label="Turno">{val(data.shift)}</F><F label="Cotista">{data.cotista === "Sim" ? "Sim" : "Não"}</F><F label="Segmento de cota">{data.cotista === "Sim" ? val(data.quota) : "Não se aplica"}</F><F label="Ano de ingresso na escola">{val(data.yearOfEntry)}</F></div>
      <div className="ficha-section">Dados pessoais</div><F label="Nome do estudante">{student}</F><F label="Nome social">{val(data.socialName)}</F><div className="ficha-grid"><F label="Idade">{val(data.age)}</F><F label="Raça/Cor">{val(data.race)}</F><F label="Estudante PCD">{yesNo(data.pcd)}</F><F label="Especificação PCD">{val(data.pcdType)}</F><F label="Utiliza transporte escolar">{yesNo(data.transport)}</F><F label="Tipo de transporte">{val(data.transportType)}</F><F label="Tamanho do kit escolar (camisa)">{val(data.shirtSize)}</F><F label="Data de nascimento">{datePt(data.birth)}</F><F label="Cidade de nascimento">{val(data.birthplace)}{data.birthplaceUf && data.birthplaceUf !== "Não informado" ? " / " + data.birthplaceUf : ""}</F><F label="Sexo">{val(data.sex)}</F><F label="Estado civil">{val(data.maritalStatus)}</F><F label="Telefone">{val(data.phone)}</F><F label="RG">{val(data.rg)}</F><F label="Órgão expedidor">{val(data.rgIssuer)}</F><F label="CPF">{formatCpf(data.cpf)}</F><F label="E-mail">{val(data.email)}</F><F label="Endereço">{val(data.address)}</F><F label="Número da residência">{val(data.residenceNumber)}</F><F label="Bairro">{val(data.neighborhood)}</F><F label="Cidade">{val(data.city)}</F><F label="UF">{val(data.state)}</F><F label="CEP">{val(data.cep)}</F></div>
      <div className="ficha-section">Filiação</div><F label="Nome da mãe">{val(data.mother)}</F><div className="ficha-grid"><F label="CPF da mãe">{formatCpf(data.motherCpf)}</F><F label="RG da mãe">{val(data.motherRg)} {data.motherRgIssuer || ""}</F><F label="Profissão da mãe">{val(data.motherOccupation)}</F><F label="Telefone da mãe">{val(data.motherPhone)}</F><F label="E-mail da mãe">{val(data.motherEmail)}</F><F label="Local de trabalho da mãe">{val(data.motherWorkplace)}</F><F label="Telefone de trabalho da mãe">{val(data.motherWorkPhone)}</F></div><F label="Nome do pai">{val(data.father)}</F><div className="ficha-grid"><F label="CPF do pai">{formatCpf(data.fatherCpf)}</F><F label="RG do pai">{val(data.fatherRg)} {data.fatherRgIssuer || ""}</F><F label="Profissão do pai">{val(data.fatherOccupation)}</F><F label="Telefone do pai">{val(data.fatherPhone)}</F><F label="E-mail do pai">{val(data.fatherEmail)}</F><F label="Local de trabalho do pai">{val(data.fatherWorkplace)}</F><F label="Telefone de trabalho do pai">{val(data.fatherWorkPhone)}</F></div><div className="ficha-section">Responsável legal</div><div className="ficha-grid"><F label="Nome do responsável">{val(data.guardian)}</F><F label="Parentesco">{val(data.guardianRelation)}</F><F label="CPF do responsável">{formatCpf(data.guardianCpf)}</F><F label="RG do responsável">{val(data.guardianRg)} {data.guardianRgIssuer || ""}</F><F label="Telefone do responsável">{val(data.guardianPhone)}</F><F label="E-mail do responsável">{val(data.guardianEmail)}</F><F label="Profissão do responsável">{val(data.guardianOccupation)}</F><F label="Endereço do responsável">{val(data.guardianAddress)}</F></div><div className="ficha-section">Informações complementares</div><div className="ficha-grid"><F label="Tipo sanguíneo">{val(data.bloodType)}</F><F label="Fator RH">{val(data.rhFactor)}</F><F label="Possui alergia medicamentosa?">{yesNo(data.allergy)}</F><F label="Descrição da alergia">{val(data.allergyDetails)}</F><F label="Possui medicação controlada?">{yesNo(data.medication)}</F><F label="Medicação e horário">{val(data.medicationDetails)}</F><F label="Plano/seguro de saúde">{yesNo(data.healthInsurance)}</F><F label="Hospital credenciado">{val(data.hospital)}</F><F label="Hospital indicado pela família">{val(data.familyHospital)}</F><F label="Bolsa Família">{yesNo(data.bolsaFamilia)}</F><F label="Escola de origem">{val(data.schoolOrigin)}</F><F label="Série/Ano Anterior">{val(data.previousClass)}</F><F label="Existe algum dado de saúde do estudante que deve ser informado à Escola?">{yesNo(data.healthNotes)}</F><F label="Descrição das informações de saúde">{data.healthNotes === "Sim" ? val(data.healthNotesDetails) : "Não se aplica"}</F><F label="Deseja manter os dados do responsável como contato de emergência?">{yesNo(data.emergencyUseGuardian)}</F><F label="Nome do contato de emergência">{val(data.emergencyName)}</F><F label="Parentesco do contato de emergência">{val(data.emergencyRelation)}</F><F label="Telefone de emergência">{val(data.emergencyContact)}</F></div><div className="ficha-enrollment-signatures"><p className="ficha-enrollment-date ficha-current-date" data-date-city="Bezerros">Bezerros, {enrollmentDate}</p><div className="ficha-responsible-sign"><div className="ficha-sign">Responsável pela matrícula</div></div><div className="ficha-school-signatures"><div className="ficha-sign">Secretário(a) Escolar</div><div className="ficha-sign">Diretor(a) Escolar</div></div></div>
    </article>
    <article className="ficha-paper"><Header title="Observações e informações complementares"/>{Array.from({length:30},(_,i)=><div className="ficha-rule" key={i}/>)}</article>
    <article className="ficha-paper ficha-landscape"><div className="ficha-two">
      <section><Header title="Documentação para matrícula"/><F label="Nome completo">{student}</F><div className="ficha-grid"><F label="CPF">{formatCpf(data.cpf)}</F><F label="RG">{val(data.rg)} {data.rgIssuer}</F><F label="Curso">{val(data.course)}</F><F label="E-mail">{val(data.email)}</F><F label="Telefone">{val(data.phone)}</F></div><ol className="ficha-list">{[["certidao_nascimento","Certidão de nascimento (original ou cópia autenticada)"],["rg_cpf_estudante","Carteira de Identidade – RG"],["rg_cpf_estudante","Cadastro de pessoa física – CPF"],["ficha_matricula","Ficha de matrícula fornecida pela Secretaria da Escola"],["duas_fotos_3x4","02 fotos 3×4"],["comprovante_residencia","Comprovante de residência com CEP"],["cartao_vacina","Cópia do cartão de vacina atualizado"],["comprovante_renda","Comprovante de renda familiar, quando aplicável"],["comprovante_vulnerabilidade","Documento expedido para comprovar vulnerabilidade socioeconômica, quando aplicável"],["ficha_18","Ficha 18 referente à conclusão do ensino fundamental"]].map(([type,x])=><li key={x}><span className="ficha-check" style={{fontWeight:800,textAlign:"center"}}>{documentDelivered(type)}</span>{x}</li>)}</ol><p className="ficha-small"><b>Obs. 1:</b> O PDF original indica entrega obrigatória de documentos no ato da matrícula. <b>Obs. 2:</b> O modelo cita prazo de 29/01/2026 para a Ficha 18; confirmar a validade desse prazo antes do uso atual.</p><p className="ficha-center">{city}, {enrollmentDate}</p><div className="ficha-sign">Assinatura do responsável pelo(a) estudante</div></section>
      <section><Header title="Comprovante de matrícula estudantil"/><div className="ficha-callout"><F label="Nome completo">{student}</F><F label="CPF">{formatCpf(data.cpf)}</F><F label="RG">{val(data.rg)} {data.rgIssuer}</F><F label="Curso">{val(data.course)}</F><F label="E-mail">{val(data.email)}</F><F label="Telefone">{val(data.phone)}</F></div><div className="ficha-section">Entregue e conferido</div><ol className="ficha-list">{[["certidao_nascimento","Certidão de nascimento"],["rg_cpf_estudante","Carteira de Identidade – RG"],["rg_cpf_estudante","Cadastro de pessoa física – CPF"],["ficha_matricula","Ficha de matrícula da Secretaria"],["duas_fotos_3x4","02 fotos 3×4"],["comprovante_residencia","Comprovante de residência com CEP"],["cartao_vacina","Cartão de vacina atualizado"],["comprovante_renda","Comprovante de renda familiar"],["comprovante_vulnerabilidade","Documento de vulnerabilidade socioeconômica"],["ficha_18","Ficha 18"]].map(([type,x])=><li key={x}><span className="ficha-check" style={{fontWeight:800,textAlign:"center"}}>{documentDelivered(type)}</span>{x}</li>)}</ol><p className="ficha-small">Marque os documentos somente após conferência real.</p><p className="ficha-center">{city}, {enrollmentDate}</p><div className="ficha-sign">Assinatura e carimbo do(a) servidor(a) da unidade escolar</div></section>
    </div></article>
    <article className="ficha-paper ficha-blank-page" aria-label="Folha em branco antes da ficha de saúde"></article>
    <article className="ficha-paper ficha-health"><Header title="Ficha de saúde do(a) estudante"/><F label="Nome do(a) estudante">{student}</F><div className="ficha-section">Dados do pai</div><F label="Nome">{val(data.father)}</F><F label="Endereço residencial">{val(data.address)}, Nº {val(data.residenceNumber)}, {val(data.city)} - {val(data.state)}</F><div className="ficha-grid"><F label="Telefone">{val(data.fatherPhone)}</F><F label="Profissão">{val(data.fatherOccupation)}</F><F label="Local de trabalho">{val(data.fatherWorkplace)}</F><F label="Telefone do trabalho">{val(data.fatherWorkPhone)}</F></div><div className="ficha-section">Dados da mãe</div><F label="Nome">{val(data.mother)}</F><F label="Endereço residencial">{val(data.address)}, Nº {val(data.residenceNumber)}, {val(data.city)} - {val(data.state)}</F><div className="ficha-grid"><F label="Telefone">{val(data.motherPhone)}</F><F label="Profissão">{val(data.motherOccupation)}</F><F label="Local de trabalho">{val(data.motherWorkplace)}</F><F label="Telefone do trabalho">{val(data.motherWorkPhone)}</F></div><div className="ficha-section">Dados médicos</div><div className="ficha-grid"><F label="Seguro saúde">{yesNo(data.healthInsurance)}</F><F label="Hospital credenciado">{val(data.hospital)}</F><F label="Hospital indicado pela família">{val(data.familyHospital)}</F><F label="Alergia medicamentosa">{yesNo(data.allergy)}</F><F label="Qual alergia">{val(data.allergyDetails)}</F><F label="Medicação controlada">{yesNo(data.medication)}</F><F label="Qual medicação">{val(data.medicationDetails)}</F><F label="Tipo sanguíneo">{val(data.bloodType)} {val(data.rhFactor)}</F><F label="Em caso de emergência, procurar">{val(data.emergencyName)}</F><F label="Parentesco">{val(data.emergencyRelation)}</F><F label="Telefone">{val(data.emergencyContact)}</F><F label="Existe algum dado de saúde do estudante que deve ser informado à Escola?">{yesNo(data.healthNotes)}</F></div><F label="Descrição das informações de saúde">{data.healthNotes === "Sim" ? val(data.healthNotesDetails) : "Não se aplica"}</F><F label="Deseja manter os dados do responsável legal como contato de emergência?">{yesNo(data.emergencyUseGuardian)}</F><F label="Nome do contato de emergência">{val(data.emergencyName)}</F><F label="Parentesco">{val(data.emergencyRelation)}</F><F label="Telefone de emergência">{val(data.emergencyContact)}</F><p className="ficha-center">{city}, {enrollmentDate}</p><div className="ficha-sign">Assinatura do(a) responsável</div></article>
    <article className="ficha-paper ficha-blank-page" aria-label="Folha em branco após a ficha de saúde"></article>
    <article className="ficha-paper ficha-image-consent"><Header title="Instrumento de concessão de imagem e som da voz"/><p className="ficha-legal ficha-consent-intro">Pelo presente instrumento, a Secretaria de Educação do Estado de Pernambuco, estabelecida na Av. Afonso Olindense, 1513 – Várzea – Recife/PE – CEP 50.810-000, denominada CESSIONÁRIA, e, de outro lado, o(a) estudante <b>{student}</b>, representado(a), quando necessário, por <b>{val(data.guardian)}</b>, firmam o presente instrumento.</p><p className="ficha-legal">CLÁUSULA 1: O(A) CEDENTE poderá participar de serviços caracteristicamente eventuais, como depoente ou figurante, em peças comerciais e programas institucionais no âmbito da Secretaria de Educação.</p><p className="ficha-legal">CLÁUSULA 2: O modelo anexado indica veiculação entre 2026 e 2029, em território nacional, por mídias eletrônicas, impressas e demais meios descritos no instrumento original.</p><p className="ficha-legal">CLÁUSULA 3: A autorização de uso de imagem e som da voz deve ser confirmada e assinada conforme a política institucional vigente.</p><p className="ficha-legal">CLÁUSULA 4: A utilização das obras produzidas deverá observar a finalidade e as condições do instrumento oficial. Esta prévia não substitui a revisão jurídica do documento original.</p><p className="ficha-center ficha-consent-date">{city}, {enrollmentDate}</p><div className="ficha-sign ficha-consent-signature">Cessionário: Secretaria de Educação de Pernambuco</div><div className="ficha-sign ficha-consent-signature">Cedente / responsável legal: {val(data.guardian)}</div><div className="ficha-section ficha-consent-summary">Resumo de contato</div><F label="Estudante">{student}</F><F label="Celular">{val(data.phone)}</F><F label="Endereço">{val(data.address)}, Nº {val(data.residenceNumber)}, {val(data.neighborhood)}, {val(data.city)} - {val(data.state)}</F><F label="E-mail">{val(data.email)}</F><F label="Data de nascimento">{datePt(data.birth)}</F><F label="Escola">Escola Técnica Estadual Maria José Vasconcelos</F></article>
    <article className="ficha-paper ficha-blank-page" aria-label="Verso em branco para impressão frente e verso"></article>
    <article className="ficha-paper ficha-term"><img className="ficha-logo" src="/secretaria-educacao.svg" alt="Secretaria de Educação de Pernambuco"/><div className="ficha-school">ESCOLA TÉCNICA ESTADUAL MARIA JOSÉ VASCONCELOS<br/>Rua José Pereira de Mendonça, s/n, Santo Amaro II - Bezerros - PE<br/>INEP 26176211 e Cadastro Escolar E-201017</div><h2 className="ficha-title">Termo de compromisso<br/><span style={{fontSize:11}}>Responsabilidade compartilhada no processo educacional</span></h2><F label="Nome do estudante">{student}</F><F label="Matrícula"/><F label="Série/Ano">1º Ano - {val(data.course)}</F><p className="ficha-legal ficha-term-intro">Eu, <b>{val(data.guardian)}</b>, inscrito(a) no Cadastro de Pessoas Físicas (CPF) sob o nº <b>{formatCpf(data.guardianCpf)}</b>, contato telefônico <b>{val(data.guardianPhone)}</b>, residente e domiciliado(a) em <b>{val(data.address)} - {val(data.city)} - {val(data.state)}</b>, responsável legal pelo(a) estudante acima identificado(a), declaro estar ciente e de acordo com os deveres da família em relação ao processo educacional, conforme os princípios estabelecidos pela Constituição Federal (arts. 205 e 229), pelo Estatuto da Criança e do Adolescente – ECA (Lei nº 8.069/1990), pelo Estatuto da Juventude (Lei nº 12.852/2013), pela Lei de Diretrizes e Bases da Educação Nacional – LDB (Lei nº 9.394/1996), pelo Programa Escola em Tempo Integral (Lei nº 14.640/2023), pela Política de Educação Integral (Lei Complementar nº 125/2008 e alterações) e pelas normas da Rede Estadual de Ensino de Pernambuco.</p><p><b>Comprometo-me a:</b></p><ol className="ficha-list ficha-legal">{["Acompanhar regularmente o desempenho acadêmico e a frequência escolar do(a) estudante, mantendo diálogo com a gestão sempre que necessário.","Zelar pela frequência e pontualidade; em caso de ausências, comunicar à escola situações imprevistas ou motivos de doença.","Estimular o uso do fardamento como forma de promover a segurança e a organização escolar.","Orientar e estimular a disciplina e o respeito às normas da escola, aos profissionais da educação e aos colegas.","Incentivar a participação e dedicação nas atividades complementares propostas pela escola, na perspectiva da Educação Integral.","Cumprir as orientações da escola, participar sempre que possível de projetos, reuniões e atendimentos e responder às comunicações enviadas.","Informar mudanças de endereço ou telefone, para manter atualizados os meios de contato com a família.","Atuar colaborativamente, apoiando o(a) estudante na rotina de estudos e na resolução de dificuldades."].map(x=><li key={x}>{x}</li>)}</ol><p className="ficha-small">Continua na próxima página.</p></article>
    <article className="ficha-paper ficha-term"><img className="ficha-logo" src="/secretaria-educacao.svg" alt="Secretaria de Educação de Pernambuco"/><div className="ficha-school">ESCOLA TÉCNICA ESTADUAL MARIA JOSÉ VASCONCELOS</div><h2 className="ficha-title">Termo de compromisso — continuação</h2><p className="ficha-legal">Declaro estar ciente de que a frequência escolar é obrigatória, com o mínimo de 75% dos 200 dias letivos; a família tem o dever legal de garantir condições para o desenvolvimento educacional do(a) estudante, incluindo comportamento adequado, zelo pelo patrimônio público, respeito aos servidores e participação nas atividades escolares. A família exerce papel essencial no processo de ensino-aprendizagem e contribui para a formação integral do(a) jovem.</p><p className="ficha-legal">Em caso de ausência ou descumprimento frequente dessas responsabilidades, a escola poderá tomar medidas previstas no Estatuto da Criança e do Adolescente (Lei nº 8.069/1990) e na Lei Estadual nº 12.280/2002, inclusive encaminhamentos aos órgãos competentes, visando à proteção integral e ao desenvolvimento da criança ou adolescente.</p><p className="ficha-legal">Fui informado(a) de que, conforme a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 – LGPD), este termo só poderá ser utilizado para finalidades legítimas e previamente informadas, relacionadas à vida escolar, como acompanhamento pedagógico, comunicação com a família e registro de responsabilidades. Entendo que a assinatura tem como finalidade somar esforços para o melhor desenvolvimento e desempenho escolar do(a) jovem sob minha responsabilidade.</p><p className="ficha-legal ficha-term-lgpd">Por fim, autorizo a coleta, o tratamento e o compartilhamento dos dados fornecidos em conformidade com as regras e princípios da LGPD.</p><p className="ficha-center ficha-term-date ficha-current-date" data-date-city={city}>{city}, {enrollmentDate}</p><div className="ficha-sign ficha-term-signature">Assinatura do(a) responsável legal</div><div className="ficha-sign ficha-term-signature">Assinatura do(a) gestor(a) escolar</div><p className="ficha-small ficha-center ficha-term-note">Prévia gerada a partir dos campos do sistema. Conferir o documento oficial antes de uso institucional.</p></article>


    <style>{`
      @media print {
        /* Impressão 1 (ETEMJV): manter a ficha completa, inclusive as três assinaturas, em uma única folha A4. */
        .ficha-preview .ficha-enrollment {
          box-sizing: border-box !important;
          height: 285mm !important;
          min-height: 0 !important;
          max-height: 285mm !important;
          overflow: hidden !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
          break-after: page !important;
          page-break-after: always !important;
          padding: 2.5mm !important;
          font-size: 9.5px !important;
          line-height: 1.02 !important;
        }
        .ficha-preview .ficha-enrollment .ficha-logo {
          width: 82px !important;
          margin: 0 auto 1px !important;
        }
        .ficha-preview .ficha-enrollment .ficha-school {
          font-size: 9px !important;
          line-height: 1.02 !important;
          margin: 0 0 3px !important;
        }
        .ficha-preview .ficha-enrollment .ficha-title {
          font-size: 14px !important;
          line-height: 1.05 !important;
          margin: 2px 0 5px !important;
        }
        .ficha-preview .ficha-enrollment .ficha-photo-box {
          top: 2mm !important;
          right: 2mm !important;
          width: 35px !important;
          height: 47px !important;
          font-size: 7px !important;
        }
        .ficha-preview .ficha-enrollment .ficha-section {
          font-size: 9px !important;
          line-height: 1 !important;
          margin: 2px 0 1px !important;
          padding: 1px !important;
        }
        .ficha-preview .ficha-enrollment .ficha-grid {
          gap: 0 5px !important;
        }
        .ficha-preview .ficha-enrollment .ficha-field {
          font-size: 8.4px !important;
          line-height: 1.02 !important;
          margin: 0.5px 0 !important;
          overflow-wrap: anywhere !important;
        }
        .ficha-preview .ficha-enrollment-signatures {
          margin-top: 3px !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        .ficha-preview .ficha-enrollment-date {
          font-size: 9px !important;
          line-height: 1 !important;
          margin: 3px 0 8px !important;
        }
        .ficha-preview .ficha-responsible-sign {
          margin: 0 0 8px !important;
        }
        .ficha-preview .ficha-school-signatures {
          gap: 12px !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        .ficha-preview .ficha-enrollment .ficha-sign {
          font-size: 8px !important;
          line-height: 1 !important;
          margin: 0 !important;
          padding-top: 2px !important;
        }
        .ficha-preview .ficha-responsible-sign .ficha-sign {
          width: 55% !important;
        }
        .ficha-preview .ficha-school-signatures .ficha-sign {
          width: 100% !important;
        }
      }

      @media print {
        /* Ficha de matrícula: aproveitar a folha A4 inteira com texto legível e assinaturas na mesma página. */
        .ficha-preview .ficha-enrollment {
          box-sizing: border-box !important;
          height: 285mm !important;
          min-height: 285mm !important;
          max-height: 285mm !important;
          overflow: hidden !important;
          padding: 4mm !important;
          font-size: 11px !important;
          line-height: 1.08 !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
          break-after: page !important;
          page-break-after: always !important;
        }
        .ficha-preview .ficha-enrollment .ficha-logo { width: 105px !important; margin: 0 auto 2px !important; }
        .ficha-preview .ficha-enrollment .ficha-school { font-size: 10.5px !important; line-height: 1.08 !important; margin: 0 0 4px !important; }
        .ficha-preview .ficha-enrollment .ficha-title { font-size: 17px !important; line-height: 1.08 !important; margin: 3px 0 7px !important; }
        .ficha-preview .ficha-enrollment .ficha-photo-box { top: 3mm !important; right: 3mm !important; width: 43px !important; height: 58px !important; font-size: 8px !important; }
        .ficha-preview .ficha-enrollment .ficha-section { font-size: 10.5px !important; line-height: 1.05 !important; margin: 3px 0 2px !important; padding: 1.5px !important; }
        .ficha-preview .ficha-enrollment .ficha-grid { gap: 0 7px !important; }
        .ficha-preview .ficha-enrollment .ficha-field { font-size: 10.5px !important; line-height: 1.08 !important; margin: 1px 0 !important; overflow-wrap: anywhere !important; }
        .ficha-preview .ficha-enrollment-signatures { margin-top: 5px !important; break-inside: avoid !important; page-break-inside: avoid !important; }
        .ficha-preview .ficha-enrollment-date { font-size: 10.5px !important; line-height: 1.05 !important; margin: 4px 0 10px !important; }
        .ficha-preview .ficha-responsible-sign { margin: 0 0 10px !important; }
        .ficha-preview .ficha-school-signatures { gap: 16px !important; break-inside: avoid !important; page-break-inside: avoid !important; }
        .ficha-preview .ficha-enrollment .ficha-sign { font-size: 10px !important; line-height: 1.05 !important; margin: 0 !important; padding-top: 3px !important; }
        .ficha-preview .ficha-responsible-sign .ficha-sign { width: 55% !important; }
        .ficha-preview .ficha-school-signatures .ficha-sign { width: 100% !important; }
      }
    `}</style>
    <style>{`
      @media print {
        /* Ajuste final da impressão 1: ampliar a ficha sem dividir as assinaturas. */
        .ficha-preview .ficha-enrollment {
          box-sizing: border-box !important;
          height: 285mm !important;
          min-height: 285mm !important;
          max-height: 285mm !important;
          overflow: hidden !important;
          padding: 5mm 6mm !important;
          font-size: 12px !important;
          line-height: 1.12 !important;
        }
        .ficha-preview .ficha-enrollment .ficha-logo { width: 130px !important; margin: 0 auto 3px !important; }
        .ficha-preview .ficha-enrollment .ficha-school { font-size: 12px !important; line-height: 1.12 !important; margin: 0 0 5px !important; }
        .ficha-preview .ficha-enrollment .ficha-title { font-size: 19px !important; line-height: 1.1 !important; margin: 4px 0 9px !important; }
        .ficha-preview .ficha-enrollment .ficha-photo-box { top: 4mm !important; right: 4mm !important; width: 50px !important; height: 67px !important; font-size: 9px !important; }
        .ficha-preview .ficha-enrollment .ficha-section { font-size: 12px !important; line-height: 1.08 !important; margin: 4px 0 2px !important; padding: 2px !important; }
        .ficha-preview .ficha-enrollment .ficha-grid { gap: 1px 9px !important; }
        .ficha-preview .ficha-enrollment .ficha-field { font-size: 11.5px !important; line-height: 1.1 !important; margin: 1px 0 !important; overflow-wrap: anywhere !important; }
        .ficha-preview .ficha-enrollment-signatures { margin-top: 7px !important; break-inside: avoid !important; page-break-inside: avoid !important; }
        .ficha-preview .ficha-enrollment-date { font-size: 11.5px !important; line-height: 1.08 !important; margin: 5px 0 12px !important; }
        .ficha-preview .ficha-responsible-sign { margin: 0 0 12px !important; }
        .ficha-preview .ficha-school-signatures { gap: 18px !important; break-inside: avoid !important; page-break-inside: avoid !important; }
        .ficha-preview .ficha-enrollment .ficha-sign { font-size: 11px !important; line-height: 1.08 !important; margin: 0 !important; padding-top: 4px !important; }
        .ficha-preview .ficha-responsible-sign .ficha-sign { width: 55% !important; }
        .ficha-preview .ficha-school-signatures .ficha-sign { width: 100% !important; }
      }
    `}</style>

    <style>{`
      @media print {
        /* Reforça o contraste sem alterar os dados ou o desenho dos modelos. */
        .ficha-preview,
        .ficha-preview .ficha-paper,
        .ficha-preview .ficha-paper * {
          color: #000000 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          text-shadow: none !important;
        }
        .ficha-preview .ficha-paper { background: #ffffff !important; }
        .ficha-preview .ficha-field b,
        .ficha-preview .ficha-section,
        .ficha-preview .ficha-title,
        .ficha-preview .ficha-school { color: #000000 !important; font-weight: 700 !important; }
        .ficha-preview .ficha-sign,
        .ficha-preview .ficha-rule,
        .ficha-preview .ficha-section,
        .ficha-preview .ficha-photo-box,
        .ficha-preview .ficha-check { border-color: #000000 !important; }
      }
    `}</style>

    <style>{`
      @media print {
        /* Somente impressão 1 / ETEMJV: ampliar a ficha e distribuir melhor o conteúdo na folha A4. */
        .ficha-preview article.ficha-enrollment {
          box-sizing: border-box !important;
          width: 100% !important;
          height: 285mm !important;
          min-height: 285mm !important;
          max-height: 285mm !important;
          padding: 8mm 9mm !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-logo {
          width: 155px !important;
          margin: 0 auto 5px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school {
          font-size: 14px !important;
          line-height: 1.18 !important;
          margin-bottom: 7px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-title {
          font-size: 23px !important;
          line-height: 1.15 !important;
          margin: 5px 0 12px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-photo-box {
          top: 8mm !important;
          right: 9mm !important;
          width: 58px !important;
          height: 77px !important;
          font-size: 10px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-grid {
          gap: 3px 14px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-section {
          font-size: 14px !important;
          line-height: 1.15 !important;
          margin: 7px 0 4px !important;
          padding: 3px 2px !important;
          border-bottom: 1.4px solid #000 !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-field {
          font-size: 13px !important;
          line-height: 1.18 !important;
          margin: 2px 0 !important;
          overflow-wrap: anywhere !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-enrollment-signatures {
          margin-top: 10px !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-enrollment-date {
          font-size: 13px !important;
          margin: 8px 0 18px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-responsible-sign {
          margin-bottom: 18px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school-signatures {
          gap: 24px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-sign {
          font-size: 12px !important;
          line-height: 1.15 !important;
          padding-top: 5px !important;
        }
      }
    `}</style>

    <style>{`
      @media print {
        /* Alinhamento superior e escala legível da primeira ficha ETEMJV. */
        .pdf-print-modal, .pdf-print-modal > div {
          display: block !important; align-items: flex-start !important;
          justify-content: flex-start !important; text-align: left !important;
        }
        .ficha-preview { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
        .ficha-preview article.ficha-enrollment {
          display: block !important; position: relative !important; box-sizing: border-box !important;
          width: 100% !important; height: 285mm !important; min-height: 285mm !important;
          max-height: 285mm !important; margin: 0 !important; padding: 5mm 7mm !important;
          overflow: hidden !important; text-align: left !important; vertical-align: top !important;
          justify-content: flex-start !important; align-content: flex-start !important;
          break-inside: avoid !important; page-break-inside: avoid !important;
          break-after: page !important; page-break-after: always !important;
        }
        .ficha-preview article.ficha-enrollment > * { flex: none !important; }
        .ficha-preview article.ficha-enrollment .ficha-logo {
          display: block !important; width: 145px !important; height: auto !important; margin: 0 auto 3px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school {
          font-size: 12px !important; line-height: 1.1 !important; margin: 0 0 3px !important; text-align: center !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-title {
          font-size: 20px !important; line-height: 1.08 !important; margin: 2px 0 6px !important; text-align: center !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-photo-box {
          top: 5mm !important; right: 7mm !important; width: 50px !important; height: 67px !important; font-size: 9px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-grid {
          display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          column-gap: 10px !important; row-gap: 1px !important; align-items: start !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-section {
          font-size: 12px !important; line-height: 1.05 !important; margin: 4px 0 2px !important;
          padding: 2px 1px !important; text-align: center !important; border-bottom: 1px solid #000 !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-field {
          font-size: 11.5px !important; line-height: 1.08 !important; margin: 1px 0 !important;
          overflow-wrap: anywhere !important; break-inside: avoid !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-enrollment-signatures {
          display: block !important; margin-top: 5px !important; break-inside: avoid !important; page-break-inside: avoid !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-enrollment-date {
          font-size: 11.5px !important; line-height: 1.05 !important; margin: 4px 0 10px !important; text-align: center !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-responsible-sign {
          display: flex !important; justify-content: center !important; margin: 0 0 9px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school-signatures {
          display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 16px !important;
          break-inside: avoid !important; page-break-inside: avoid !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-sign {
          font-size: 10.5px !important; line-height: 1.05 !important; margin: 0 !important;
          padding-top: 4px !important; border-top: 1px solid #000 !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-responsible-sign .ficha-sign {
          width: 55% !important; max-width: none !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school-signatures .ficha-sign {
          width: 100% !important; max-width: none !important;
        }
      }
    `}</style>

    <style>{`
      @media print {
        /* Último ajuste: usar a largura útil da folha e três colunas para evitar redução da ficha. */
        .ficha-preview article.ficha-enrollment {
          display: block !important;
          width: 100% !important;
          height: 285mm !important;
          min-height: 285mm !important;
          max-height: 285mm !important;
          box-sizing: border-box !important;
          margin: 0 !important;
          padding: 5mm 6mm !important;
          overflow: hidden !important;
          text-align: left !important;
          justify-content: flex-start !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-logo {
          width: 165px !important;
          margin: 0 auto 4px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school {
          font-size: 13px !important;
          line-height: 1.12 !important;
          margin: 0 0 4px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-title {
          font-size: 22px !important;
          line-height: 1.1 !important;
          margin: 3px 0 7px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-photo-box {
          top: 5mm !important;
          right: 6mm !important;
          width: 56px !important;
          height: 75px !important;
          font-size: 9px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-grid {
          display: grid !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          column-gap: 12px !important;
          row-gap: 1px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-section {
          font-size: 13px !important;
          line-height: 1.08 !important;
          margin: 4px 0 2px !important;
          padding: 2px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-field {
          font-size: 12.5px !important;
          line-height: 1.08 !important;
          margin: 1px 0 !important;
          overflow-wrap: anywhere !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-enrollment-signatures {
          margin-top: 5px !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-enrollment-date {
          font-size: 12px !important;
          margin: 4px 0 10px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-responsible-sign {
          margin: 0 0 9px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school-signatures {
          grid-template-columns: 1fr 1fr !important;
          gap: 18px !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-sign {
          font-size: 11.5px !important;
          line-height: 1.08 !important;
          margin: 0 !important;
          padding-top: 4px !important;
        }
      }
    `}</style>

    <style>{`
      @media print {
        /* Impressão 1 / ETEMJV: pequeno espaço extra para a assinatura no documento de entrega. */
        .ficha-preview article.ficha-landscape .ficha-two > section:first-child > .ficha-sign {
          margin-top: 12mm !important;
          min-height: 10mm !important;
          padding-top: 4px !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
      }
    `}</style>

    <style>{`
      @media print {
        /* Impressão 1 / ETEMJV: reservar espaço real para escrever as assinaturas,
           com atenção especial à assinatura do responsável pela matrícula. */
        .ficha-preview article.ficha-enrollment .ficha-responsible-sign {
          margin-top: 9mm !important;
          margin-bottom: 6mm !important;
          min-height: 12mm !important;
          align-items: flex-start !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-school-signatures {
          margin-top: 4mm !important;
        }
        .ficha-preview article.ficha-enrollment .ficha-sign {
          padding-top: 3px !important;
        }
      }
    `}</style>


    <style>{`
      @media print {
        /* Impressão 1 / ETEMJV: não imprimir folhas vazias de separação. */
        .ficha-preview > article.ficha-blank-page {
          display: none !important;
          break-before: auto !important;
          page-break-before: auto !important;
          break-after: auto !important;
          page-break-after: auto !important;
        }
        /* Evita que a quebra obrigatória do último termo gere uma página extra em branco. */
        .ficha-preview > article.ficha-term:last-of-type {
          break-after: auto !important;
          page-break-after: auto !important;
        }
      }
    `}</style>

  </div>;
}
