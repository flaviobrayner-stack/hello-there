import { Printer } from "lucide-react";

export type EnrollmentDocumentData = {
  protocol?: string; responsibleStaff?: string; yearOfEntry?: string; previousClass?: string; shift?: string; age?: string; 
  student?: string; socialName?: string; cpf?: string; rg?: string; rgIssuer?: string;
  birth?: string; birthplace?: string; birthplaceUf?: string; sex?: string; maritalStatus?: string; phone?: string; email?: string;
  address?: string; neighborhood?: string; city?: string; state?: string; cep?: string;
  race?: string; pcd?: string; pcdType?: string; transport?: string; transportType?: string;
  schoolOrigin?: string; shirtSize?: string; bolsaFamilia?: string; course?: string;
  quota?: string; cotista?: string; mother?: string; motherCpf?: string; motherRg?: string; motherRgIssuer?: string; motherPhone?: string; motherEmail?: string; motherOccupation?: string; motherWorkplace?: string; motherWorkPhone?: string; father?: string; fatherCpf?: string; fatherRg?: string; fatherRgIssuer?: string; fatherPhone?: string; fatherEmail?: string; fatherOccupation?: string; fatherWorkplace?: string; fatherWorkPhone?: string; guardian?: string;
  guardianRelation?: string; guardianCpf?: string; guardianRg?: string; guardianRgIssuer?: string; guardianPhone?: string; guardianEmail?: string; guardianAddress?: string; guardianOccupation?: string; healthInsurance?: string; hospital?: string;
  familyHospital?: string; allergy?: string; allergyDetails?: string; medication?: string;
  medicationDetails?: string; bloodType?: string; rhFactor?: string; emergencyContact?: string;
  emergencyName?: string; emergencyRelation?: string; emergencyUseGuardian?: string; healthNotes?: string; healthNotesDetails?: string;
  residenceZone?: string; schoolTransportProvider?: string; finalObservation?: string;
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
const currentDate = () => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }).format(new Date());
function F({ label, children }: { label: string; children?: React.ReactNode }) {
  return <div className="ficha-field"><b>{label}:</b> {children || "________________________________"}</div>;
}
function Header({ title }: { title: string }) {
  return <><img className="ficha-logo" src="/secretaria-educacao.svg" alt="Secretaria de Educação de Pernambuco"/><div className="ficha-school">ENSINO MÉDIO INTEGRADO À EDUCAÇÃO PROFISSIONAL<br/>Escola Técnica Estadual Maria José Vasconcelos</div><h2 className="ficha-title">{title}</h2></>;
}

const fieldText = (value?: string) => value?.trim() || "";
function NewMark({ checked, label }: { checked?: boolean; label: string }) {
  return <span className="new-mark"><span className={`new-box${checked ? " is-checked" : ""}`}>{checked ? "X" : ""}</span>{label}</span>;
}
function NewField({ label, value, className = "" }: { label: string; value?: string; className?: string }) {
  return <div className={"new-field " + className}><span>{label}</span><strong>{fieldText(value)}</strong></div>;
}
function NewSection({ children }: { children: React.ReactNode }) {
  return <div className="new-section">{children}</div>;
}

export function EnrollmentDocumentPreview({ data }: { data: EnrollmentDocumentData }) {
  const student = val(data.student);
  const city = data.city?.trim() || "Não Informado";
  const documentDelivered = (type: string | undefined) => type && data.deliveredDocuments?.includes(type) ? "X" : " ";
  return <div className="ficha-preview">

    <style>{`
      .new-form-page{box-sizing:border-box;background:#fff;color:#172033;font-family:Arial,Helvetica,sans-serif;padding:5mm!important;min-height:0!important;border:0!important}
      .new-topline{height:5mm;background:#b92820;margin-bottom:4mm}
      .new-header{display:flex;align-items:center;gap:4mm;margin-bottom:4mm;min-height:16mm}
      .new-header img{width:31mm;height:auto;object-fit:contain}
      .new-header h2{font-size:17pt;font-weight:800;color:#18385f;margin:0 0 1mm;text-transform:none}
      .new-header p{font-size:8.5pt;font-weight:700;margin:0}
      .new-school-use{margin-left:auto;font-size:7pt;border:1px solid #cbd5e1;padding:2mm}
      .new-section{background:#18385f;color:#fff;font-size:8.5pt;font-weight:800;padding:1.5mm 2mm;margin:2.2mm 0 1.2mm}
      .new-section small{font-size:7pt;font-weight:400}
      .new-grid{display:grid;gap:1.5mm 2mm;margin:1mm 0}
      .new-grid.two{grid-template-columns:1fr 1fr}.new-grid.three{grid-template-columns:1fr 1fr 1fr}.new-grid.four{grid-template-columns:1fr 1.15fr 1fr .8fr}
      .new-field{min-width:0;display:flex;flex-direction:column;gap:.6mm;margin:1mm 0}
      .new-field>span{font-size:6.4pt;font-weight:800;color:#46556a}
      .new-field>strong{min-height:6mm;background:#edf1f5;padding:1mm 1.4mm;font-size:8pt;font-weight:600;overflow-wrap:anywhere}
      .new-inline{display:flex;align-items:center;flex-wrap:wrap;gap:1.5mm 3mm;font-size:7pt;margin:1.3mm 0}
      .new-inline>b{font-size:6.5pt}
      .new-mark{display:inline-flex;align-items:center;gap:1mm;font-size:6.7pt;white-space:nowrap}
      .new-box{width:3.3mm;height:3.3mm;border:1px solid #1f2937;display:inline-flex;align-items:center;justify-content:center;font-size:7pt;font-weight:900;line-height:1}
      .new-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.2mm 2mm;margin:1.5mm 0}
      .new-doc-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1.7mm 2mm;margin:2mm 0}
      .new-signatures{display:grid;grid-template-columns:1fr 1fr;gap:10mm;margin-top:7mm}
      .new-signatures>div{border-top:1px solid #64748b;padding-top:1mm;font-size:6.4pt;color:#4b5563}
      .new-health-page .new-header{margin-bottom:5mm}.new-health-notice{border:1px solid #18385f;text-align:center;color:#18385f;font-size:9pt;font-weight:700;padding:3mm;margin:3mm 0 5mm}
      .new-health-page .new-section{font-size:9pt;padding:2mm;margin:3mm 0 2mm}
      .new-health-page .new-field>strong{min-height:8mm;background:#edf1f5}
      .new-question{font-size:8pt;font-weight:600;margin:4mm 0 2mm}
      .new-question .new-inline{font-weight:400;margin-top:2mm}
      .new-health-blank{margin:3mm 0 4mm}.new-health-blank div{height:8mm;border-bottom:1px solid #64748b}
      .new-health-observation{background:#edf1f5;padding:3mm;font-size:7.5pt;line-height:1.35;margin-top:4mm}
      .new-health-date{font-size:8pt;margin-top:7mm}
      .new-health-sign{width:55%;margin:13mm auto 0;border-top:1px solid #64748b;text-align:center;padding-top:1mm;font-size:7pt;font-weight:700;color:#526176}
      @media print{
        .new-form-page{width:100%;height:285mm;max-height:285mm;overflow:hidden;break-after:page;page-break-after:always;padding:4mm!important}
        .new-form-page .new-header h2{font-size:16pt}
        .new-enrollment-page{font-size:7pt}
        .new-health-page{break-before:page;page-break-before:always}
      }
    `}</style>

    <style>{".ficha-preview{font-family:'Times New Roman',Times,serif;color:#111827;font-size:14px;line-height:1.25}.ficha-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;padding:14px;border:1px solid #dbe3ee;border-radius:12px;background:#f8fafc}.ficha-print{display:flex;align-items:center;gap:8px;background:#123d76;color:white;border:0;border-radius:9px;padding:10px 14px;font-weight:700;cursor:pointer}.ficha-paper{background:white;border:1px solid #d1d5db;box-shadow:0 8px 28px #0f172a0d;margin:0 auto 18px;padding:26px 30px;max-width:820px;min-height:1000px}.ficha-enrollment{position:relative}.ficha-photo-box{position:absolute;top:24px;right:30px;width:90px;height:120px;border:1.5px solid #111827;display:flex;align-items:center;justify-content:center;text-align:center;font-size:10px;font-weight:700;line-height:1.4;background:#fff}.ficha-photo-box span{display:block}.ficha-photo-box small{font-size:8px;font-weight:400}.ficha-logo{width:210px;display:block;margin:0 auto 8px}.ficha-school{text-align:center;font-weight:700;font-size:14px}.ficha-title{text-align:center;text-transform:uppercase;font-weight:800;font-size:20px;margin:10px 0}.ficha-section{text-align:center;text-transform:uppercase;font-weight:800;font-size:14px;border-bottom:1px solid #111827;padding:3px;margin:7px 0 4px}.ficha-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}.ficha-two{display:grid;grid-template-columns:1fr 1fr;gap:18px}.ficha-two .ficha-logo{width:150px}.ficha-two .ficha-title{font-size:12px}.ficha-landscape{page:fichaLandscape}.ficha-field{font-size:14px;margin:3px 0;overflow-wrap:anywhere}.ficha-rule{height:20px;border-bottom:1px solid #4b5563}.ficha-sign{border-top:1px solid #111827;text-align:center;max-width:420px;margin:45px auto 0;padding-top:5px}.ficha-small{font-size:9px;line-height:1.4}.ficha-list{padding-left:20px}.ficha-list li{margin:5px 0}.ficha-check{display:inline-block;border:1px solid #111827;width:9px;height:9px;margin-right:5px}.ficha-callout{border:1px solid #9ca3af;padding:9px;margin:12px 0}.ficha-legal{font-size:10px;line-height:1.55;text-align:justify}.ficha-center{text-align:center;margin-top:20px}.ficha-enrollment-signatures{margin-top:1.5em}.ficha-enrollment-date{text-align:center;margin:0 0 3em 0}.ficha-responsible-sign{display:flex;justify-content:center;margin-bottom:2em}.ficha-responsible-sign .ficha-sign{width:55%;max-width:none;margin:0}.ficha-school-signatures{display:grid;grid-template-columns:1fr 1fr;gap:2em}.ficha-school-signatures .ficha-sign{width:100%;max-width:none;margin:0}@media print{@page{size:A4 portrait;margin:6mm}@page fichaLandscape{size:A4 landscape;margin:7mm}body *{visibility:hidden!important}.ficha-preview,.ficha-preview *{visibility:visible!important}html,body,#root{margin:0!important;padding:0!important;height:auto!important;min-height:0!important;overflow:visible!important}.pdf-print-modal{position:absolute!important;inset:0 auto auto 0!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;background:#fff!important;padding:0!important;margin:0!important}.pdf-print-modal>div{position:static!important;margin:0!important;width:100%!important;max-width:none!important;padding:0!important;overflow:visible!important;box-shadow:none!important;border-radius:0!important}.pdf-print-modal>div>div:first-child{display:none!important}.ficha-preview{position:static!important;width:100%!important;margin:0!important;padding:0!important;background:#fff!important;font-family:Arial,Helvetica,sans-serif!important}.ficha-toolbar{display:none!important}.ficha-paper{box-sizing:border-box!important;box-shadow:none!important;border:0!important;margin:0!important;padding:0!important;max-width:none!important;min-height:0!important;break-after:page!important;page-break-after:always!important;break-before:auto!important;page-break-before:auto!important}.ficha-paper:last-child{break-after:auto!important;page-break-after:auto!important}.ficha-blank-page{height:285mm!important;max-height:285mm!important;break-after:page!important;page-break-after:always!important}.ficha-enrollment{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:9px!important;line-height:1.12!important;break-after:page!important;page-break-after:always!important}.ficha-enrollment .ficha-logo{width:115px!important;margin:0 auto 2px!important}.ficha-enrollment .ficha-school{font-size:9px!important;line-height:1.15!important}.ficha-enrollment .ficha-title{font-size:12px!important;margin:3px 0!important}.ficha-enrollment .ficha-photo-box{top:5px!important;right:2px!important;width:48px!important;height:64px!important;font-size:7px!important}.ficha-enrollment .ficha-section{font-size:8px!important;padding:2px!important;margin:4px 0 2px!important}.ficha-enrollment .ficha-grid{grid-template-columns:1fr 1fr!important;gap:0 8px!important}.ficha-enrollment .ficha-field{font-size:8.5px!important;line-height:1.12!important;margin:1.4px 0!important;overflow-wrap:anywhere!important}.ficha-enrollment .ficha-signatures{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;margin-top:8px!important}.ficha-enrollment .ficha-sign{font-size:7.5px!important;margin:10px 0 0!important;padding-top:3px!important;max-width:none!important}.ficha-enrollment .ficha-center{font-size:8px!important;margin-top:5px!important;margin-bottom:2em!important}.ficha-paper:nth-of-type(2){height:285mm!important;max-height:285mm!important;overflow:hidden!important;padding-top:2mm!important}.ficha-paper:nth-of-type(2) .ficha-logo{width:120px!important}.ficha-paper:nth-of-type(2) .ficha-title{font-size:14px!important;margin:5px 0!important}.ficha-paper:nth-of-type(2) .ficha-rule{height:8.2mm!important}.ficha-landscape{page:fichaLandscape!important;height:196mm!important;max-height:196mm!important;overflow:hidden!important;break-before:page!important;page-break-before:always!important;break-after:page!important;page-break-after:always!important}.ficha-two{position:relative!important;display:grid!important;grid-template-columns:1fr 1fr!important;gap:8mm!important}.ficha-landscape .ficha-two:after{content:'';position:absolute;top:0;bottom:0;left:50%;border-left:1px dashed #64748b;pointer-events:none}.ficha-landscape .ficha-two:before{content:'PONTILHADO PARA CORTE';position:absolute;z-index:1;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-90deg);background:#fff;padding:2px 5px;font-size:7px;letter-spacing:1px;color:#475569;white-space:nowrap}.ficha-two .ficha-logo{width:145px!important}.ficha-two .ficha-school{font-size:10px!important}.ficha-two .ficha-title{font-size:13px!important;margin:5px 0!important}.ficha-two .ficha-field{font-size:10px!important;line-height:1.2!important;margin:3px 0!important}.ficha-two .ficha-section{font-size:10px!important;margin:5px 0!important;padding:3px!important}.ficha-two .ficha-list{padding-left:17px!important}.ficha-two .ficha-list li{font-size:9.5px!important;line-height:1.2!important;margin:3px 0!important}.ficha-two .ficha-small{font-size:8px!important;line-height:1.2!important}.ficha-two .ficha-sign{font-size:9px!important;margin-top:12px!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-title{font-size:15px!important;margin:7px 0!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-school{font-size:11px!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-logo{width:150px!important;margin-bottom:4px!important}.ficha-health{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:11px!important;line-height:1.25!important}.ficha-health .ficha-field{font-size:10.5px!important;margin:3px 0!important;line-height:1.2!important}.ficha-health .ficha-section{font-size:11px!important;margin:6px 0 3px!important;padding:3px!important}.ficha-image-consent{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:11px!important;line-height:1.3!important}.ficha-image-consent .ficha-legal{font-size:10.5px!important;line-height:1.3!important;margin:8px 0!important}.ficha-image-consent .ficha-field{font-size:10.5px!important;margin:4px 0!important}.ficha-image-consent .ficha-sign{margin-top:15px!important}.ficha-term,.ficha-term{height:285mm!important;max-height:285mm!important;overflow:hidden!important;font-size:12px!important;line-height:1.35!important;break-after:page!important;page-break-after:always!important}.ficha-term .ficha-legal,.ficha-term .ficha-legal{font-size:11.5px!important;line-height:1.35!important;margin:10px 0!important}.ficha-term .ficha-list li{font-size:11px!important;line-height:1.3!important;margin:7px 0!important}.ficha-term .ficha-title,.ficha-term .ficha-title{font-size:16px!important}.ficha-term .ficha-sign,.ficha-term .ficha-sign{margin-top:18px!important}.ficha-preview,.ficha-preview *{font-family:'Times New Roman',Times,serif!important}.ficha-preview{font-size:14px!important;line-height:1.2!important}.ficha-title{font-size:20px!important;line-height:1.08!important}.ficha-school{font-size:14px!important;line-height:1.15!important}.ficha-field{font-size:14px!important;line-height:1.15!important;margin:2px 0!important}.ficha-section{font-size:14px!important;line-height:1.1!important;margin:5px 0 3px!important;padding:2px!important}.ficha-legal{font-size:14px!important;line-height:1.2!important;text-align:justify}.ficha-small{font-size:12px!important;line-height:1.15!important}.ficha-list li{font-size:14px!important;line-height:1.15!important;margin:3px 0!important}.ficha-paper{padding:5mm!important;min-height:0!important}.ficha-health,.ficha-image-consent,.ficha-term{height:auto!important;max-height:none!important;overflow:visible!important}.ficha-enrollment{height:auto!important;max-height:none!important;overflow:visible!important}.ficha-blank-page{height:285mm!important;max-height:285mm!important;overflow:hidden!important}.ficha-enrollment .ficha-field{font-size:14px!important;line-height:1.05!important;margin:1px 0!important}.ficha-enrollment .ficha-section{font-size:14px!important;margin:3px 0 1px!important;padding:1px!important}.ficha-enrollment .ficha-school{font-size:12px!important}.ficha-enrollment .ficha-title{font-size:20px!important;margin:2px 0 1em!important}.ficha-enrollment .ficha-logo{width:100px!important;margin:0 auto 1px!important}.ficha-enrollment .ficha-grid{gap:0 6px!important}.ficha-enrollment .ficha-photo-box{top:2px!important;right:2px!important;width:42px!important;height:56px!important;font-size:9px!important}.ficha-enrollment .ficha-sign{font-size:12px!important;margin-top:0!important}.ficha-enrollment .ficha-center{font-size:14px!important}.ficha-two .ficha-title{font-size:20px!important}.ficha-two .ficha-field,.ficha-two .ficha-list li{font-size:14px!important;line-height:1.12!important}.ficha-two .ficha-school{font-size:12px!important}.ficha-two .ficha-sign{font-size:12px!important;margin-top:10px!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-title{font-size:20px!important;margin:5px 0!important}.ficha-paper:not(.ficha-enrollment):not(.ficha-landscape) .ficha-logo{width:130px!important;margin-bottom:2px!important}.ficha-paper:nth-of-type(2) .ficha-rule{height:8.5mm!important}.ficha-health .ficha-field,.ficha-image-consent .ficha-field{font-size:14px!important;margin:2px 0!important}.ficha-health .ficha-section,.ficha-image-consent .ficha-section{font-size:14px!important;margin:4px 0 2px!important}.ficha-term .ficha-legal{font-size:14px!important;line-height:1.2!important;margin:5px 0!important}.ficha-term .ficha-list li{font-size:14px!important;line-height:1.15!important;margin:4px 0!important}.ficha-term .ficha-title{font-size:20px!important}.ficha-term .ficha-sign{margin-top:12px!important}}"} </style><style>{`.ficha-term .ficha-term-intro, .ficha-term .ficha-term-lgpd { font-size: 14px; line-height: 1.5; } .ficha-term .ficha-term-date { margin-top: 2em; } .ficha-term .ficha-term-signature { margin-top: 2em; } .ficha-term .ficha-term-note { margin-top: 2em; } @media print { .ficha-term .ficha-term-intro, .ficha-term .ficha-term-lgpd { font-size: 14px !important; line-height: 1.5 !important; } .ficha-term .ficha-term-date { margin-top: 2em !important; } .ficha-term .ficha-term-signature { margin-top: 2em !important; } .ficha-term .ficha-term-note { margin-top: 2em !important; } }`}</style><style>{`@media print { .ficha-image-consent .ficha-school { margin-bottom: 2em !important; } .ficha-image-consent .ficha-title { margin-top: 0 !important; margin-bottom: 2em !important; } .ficha-image-consent .ficha-legal { font-size: 14px !important; line-height: 1.2 !important; } .ficha-image-consent .ficha-consent-intro { margin-top: 0 !important; } .ficha-image-consent .ficha-consent-date { margin-top: 0 !important; margin-bottom: 2em !important; } .ficha-image-consent .ficha-consent-signature { margin-top: 2em !important; } .ficha-image-consent .ficha-consent-summary { margin-top: 2em !important; } }`}</style>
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
\n    <div className="ficha-toolbar"><div><strong>Prévia dos documentos oficiais</strong><div className="text-xs text-slate-500">Modelo baseado no PDF anexado. Campos sem dados são preenchidos com “Não Informado”.</div></div><button className="ficha-print" type="button" onClick={() => window.print()}><Printer size={16}/> Imprimir / Salvar PDF</button></div>
    
    <article className="ficha-paper new-form-page new-enrollment-page">
      <div className="new-topline" />
      <header className="new-header">
        <img src="/ete-logo.svg" alt="ETE" />
        <div><h2>Ficha de matrícula</h2><p>Ensino Médio Integrado · Inscrição nº {fieldText(data.protocol)}</p></div>
        <div className="new-school-use">Uso da escola</div>
      </header>
      <NewSection>1. DADOS DO SISTEMA</NewSection>
      <div className="new-grid two"><NewField label="NOME (COMO NO DOCUMENTO)" value={data.student}/><NewField label="NOME SOCIAL" value={data.socialName}/></div>
      <div className="new-grid four"><NewField label="Nº DE INSCRIÇÃO" value={data.protocol}/><NewField label="CPF" value={data.cpf}/><NewField label="DATA DE NASCIMENTO" value={fieldText(data.birth) ? datePt(data.birth) : ""}/><NewField label="TURNO" value={data.shift}/></div>
      <div className="new-grid two"><NewField label="ESCOLA" value="Escola Técnica Estadual Maria José Vasconcelos"/><NewField label="COTA" value={data.cotista === "Sim" ? data.quota : "Não cotista"}/></div>
      <div className="new-grid three"><NewField label="CURSO" value={data.course}/><NewField label="E-MAIL CADASTRADO" value={data.email}/><NewField label="CELULAR CADASTRADO" value={data.phone}/></div>
      <NewSection>2. DADOS DO ESTUDANTE <small>(letra de forma; marque com X)</small></NewSection>
      <div className="new-inline">
        <b>SEXO</b><NewMark checked={data.sex === "Masculino"} label="Masculino"/><NewMark checked={data.sex === "Feminino"} label="Feminino"/>
        <b>COR OU RAÇA</b>{["Branca","Preta","Parda","Amarela","Indígena","Não declarada"].map(x=><NewMark key={x} checked={data.race === x} label={x}/>)}
      </div>
      <NewField label="RESPONSÁVEL I — NOME" value={data.mother}/>
      <NewField label="RESPONSÁVEL II — NOME" value={data.father}/>
      <div className="new-grid two"><NewField label="PROFISSÃO DO RESPONSÁVEL I" value={data.motherOccupation}/><NewField label="PROFISSÃO DO RESPONSÁVEL II" value={data.fatherOccupation}/></div>
      <div className="new-inline"><b>NACIONALIDADE</b><NewMark label="Brasileira"/><NewMark label="Estrangeira — país: ______________________________"/></div>
      <div className="new-grid two"><NewField label="MUNICÍPIO DE NASCIMENTO" value={data.birthplace}/><NewField label="UF" value={data.birthplaceUf}/></div>
      <div className="new-inline"><b>TEM DEFICIÊNCIA, TRANSTORNO OU ALTAS HABILIDADES?</b><NewMark checked={data.pcd === "Não"} label="Não"/><NewMark checked={data.pcd === "Sim"} label="Sim — marque abaixo:"/></div>
      <div className="new-options">{["Cegueira","Baixa visão","Surdez","Deficiência auditiva","Surdocegueira","Deficiência física","Deficiência intelectual","Deficiência múltipla","Autismo","Síndrome de Asperger","Síndrome de Rett","Transtorno desintegrativo","Altas habilidades","Síndrome de Down","Transt. globais do desenvolv."].map(x=><NewMark key={x} checked={data.pcd === "Sim" && (data.pcdType || "").toLowerCase().includes(x.toLowerCase())} label={x}/>)}</div>
      <NewSection>3. ENDEREÇO E CONTATO</NewSection>
      <div className="new-grid three"><NewField label="CEP" value={data.cep}/><NewField label="NÚMERO" /><NewField label="COMPLEMENTO"/></div>
      <NewField label="RUA, AVENIDA… (SEM O NÚMERO)" value={data.address}/>
      <div className="new-grid two"><NewField label="BAIRRO" value={data.neighborhood}/><NewField label="TELEFONE DE CONTATO (DDD + NÚMERO)" value={data.phone}/></div>
      <div className="new-grid three"><NewField label="MUNICÍPIO" value={data.city}/><NewField label="UF" value={data.state}/><div className="new-field"><span>ZONA ONDE MORA</span><div className="new-inline"><NewMark checked={data.residenceZone === "Urbana"} label="Urbana"/><NewMark checked={data.residenceZone === "Rural"} label="Rural"/></div></div></div>
      <NewSection>4. RESPONSÁVEL, ESCOLARIZAÇÃO E TRANSPORTE</NewSection>
      <div className="new-inline"><b>RESPONSÁVEL PELO ESTUDANTE</b><NewMark checked={data.guardianRelation === "Pai"} label="Pai"/><NewMark checked={data.guardianRelation === "Mãe"} label="Mãe"/><NewMark checked={!!data.guardianRelation && !["Pai","Mãe"].includes(data.guardianRelation)} label="Outra pessoa"/><NewMark label="O próprio estudante (18 anos ou mais)"/></div>
      <NewField label="NOME DO RESPONSÁVEL (SÓ SE OUTRA PESSOA)" value={data.guardianRelation && !["Pai","Mãe"].includes(data.guardianRelation) ? data.guardian : ""}/>
      <div className="new-grid two">
        <div className="new-field"><span>RECEBE ESCOLARIZAÇÃO EM OUTRO ESPAÇO?</span><div className="new-inline"><NewMark label="Não"/><NewMark label="Em hospital"/><NewMark label="Em domicílio"/></div></div>
        <div className="new-field"><span>USA TRANSPORTE ESCOLAR PÚBLICO?</span><div className="new-inline"><NewMark checked={!data.schoolTransportProvider || data.schoolTransportProvider === "Não"} label="Não"/><NewMark checked={data.schoolTransportProvider === "Estado"} label="Sim — Estado"/><NewMark checked={data.schoolTransportProvider === "Prefeitura"} label="Sim — Prefeitura"/></div></div>
      </div>
      <div className="new-field"><span>SE USA, QUAL (PODE MARCAR MAIS DE UM)</span><div className="new-options">{["Van/kombi","Micro-ônibus","Ônibus","Bicicleta","Tração animal","Outro rodoviário","Barco até 5","Barco 5 a 15","Barco 15 a 35","Barco acima de 35","Trem/metrô"].map(x=><NewMark key={x} checked={data.transport === "Sim" && (data.transportType || "").toLowerCase().includes(x.toLowerCase().split("/")[0])} label={x}/>)}</div></div>
      <NewSection>5. DOCUMENTOS <small>(a escola marca)</small></NewSection>
      <div className="new-doc-grid">{[[ "rg_cpf_estudante","Documento oficial com foto"],["rg_cpf_estudante","CPF"],["certidao_nascimento","Certidão de nascimento"],["duas_fotos_3x4","2 fotos 3x4"],["comprovante_residencia","Comprovante de residência com CEP"],["cartao_vacina","Cartão de vacinação"],["ficha_18","Histórico escolar (ou declaração de conclusão do 9º ano)"]].map(([type,label])=><NewMark key={label} checked={!!data.deliveredDocuments?.includes(type)} label={label}/>)}</div>
      <div className="new-signatures"><div>Assinatura do(a) responsável ou do(a) estudante maior de idade · data</div><div>Servidor(a) da escola (nome e matrícula) · data</div></div>
    </article>
    <article className="ficha-paper new-form-page new-back-page">
      <div className="new-topline"/>
      <header className="new-header"><img src="/ete-logo.svg" alt="ETE"/><div><h2>Ficha de matrícula</h2><p>QUESTIONÁRIO SOCIOECONÔMICO · Inscrição nº {data.protocol || "____________"}</p></div><div className="new-school-use">Uso da escola</div></header>
      <NewField label="ESTUDANTE" value={data.student}/>
      <NewSection>6. QUESTIONÁRIO SOCIOECONÔMICO <small>(preenchimento obrigatório; marque uma opção em cada linha)</small></NewSection>
      <div className="new-question">1. Qual seu Estado civil?<div className="new-inline">{["Solteiro","Casado","Desquitado","Viúvo","União Informal"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">2. Qual a sua faixa de renda individual?<div className="new-options">{["Até R$ 500,00","De R$ 500,01 a R$ 1.000,00","De R$ 1.000,01 a R$ 3.000,00","De R$ 3.000,01 a R$ 6.000,00","De R$ 6.000,01 a R$ 9.000,00","Acima de R$ 9.000,00"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">3. Qual a sua faixa de renda familiar?<div className="new-options">{["Até R$ 500,00","De R$ 500,01 a R$ 1.000,00","De R$ 1.000,01 a R$ 3.000,00","De R$ 3.000,01 a R$ 6.000,00","De R$ 6.000,01 a R$ 9.000,00","Acima de R$ 9.000,00"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">4. Está trabalhando?<div className="new-inline"><NewMark label="Sim"/><NewMark label="Não"/></div></div>
      <div className="new-question">5. Se estiver trabalhando, está na área do curso?<div className="new-inline"><NewMark label="Sim"/><NewMark label="Não"/><NewMark label="Não estou trabalhando"/></div></div>
      <div className="new-question">6. Qual a importância de cada um dos fatores abaixo na determinação da sua escolha por este Curso?
        {["Amigos ou colegas já se matricularam nele","Gosto das atividades relacionadas ao curso","Pela oportunidade de emprego","Foi o curso em que consegui me matricular"].map(x=><div className="new-inline"><span style={{minWidth:"55%"}}>{x}</span><NewMark label="Muito"/><NewMark label="Alguma"/><NewMark label="Pouca"/></div>)}
      </div>
      <div className="new-question">7. Qual a sua ocupação principal?<div className="new-options">{["Funcionário Público","Empregado na iniciativa Privada","Autônomo","Produtor Rural","Empresário","Estudante","Do Lar","Aposentado"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">8. Qual o setor no qual você atua/trabalha?<div className="new-options">{["Não trabalho atualmente","Comércio","Indústria","Construção","Agricultura","Serviços","Outros"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">9. Que tipo de posição ou cargo que você exerce atualmente?<div className="new-options">{["Não trabalho atualmente","Estagiário","Administrativa","Supervisão ou Gerência","Diretoria (presidência/direção)","Geral/Superintendente/Proprietário"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">10. Amigos ou colegas já matriculares nele?<div className="new-inline"><NewMark label="Muita"/><NewMark label="Alguma"/><NewMark label="Pouca"/></div></div>
      <div className="new-question">11. Você está satisfeito com:
        {["Sua vida profissional","Sua situação financeira","Sua vida social (amigos, família, etc.)"].map(x=><div className="new-inline"><span style={{minWidth:"55%"}}>{x}</span><NewMark label="Muito"/><NewMark label="Parcialmente"/><NewMark label="Pouco"/></div>)}
      </div>
      <div className="new-section" style={{background:"#edf1f5",color:"#18385f"}}>Perguntas do perfil de entrada</div>
      <div className="new-question">12. Até que série estudaram a sua mãe e o seu pai (ou as pessoas responsáveis por você)?
        {["Mãe ou responsável","Pai ou responsável"].map(x=><div className="new-question">{x}<div className="new-options">{["Não estudou ou não completou o 5º ano","Completou o 5º ano, mas não o 9º","Completou o 9º ano, mas não o ensino médio","Completou o ensino médio, mas não a faculdade","Completou a faculdade","Não sei"].map(y=><NewMark label={y}/>)}</div></div>)}
      </div>
      <div className="new-question">13. Na sua casa tem:
        <div className="new-inline"><span style={{minWidth:"48%"}}>Internet (wi-fi ou de celular) que você pode usar para estudar</span><NewMark label="Sim"/><NewMark label="Não"/></div>
        <div className="new-inline"><span style={{minWidth:"48%"}}>Computador ou notebook</span><NewMark label="Não tem"/><NewMark label="Tem um"/><NewMark label="Tem dois ou mais"/></div>
      </div>
      <div className="new-question">14. Quanto tempo você vai levar, em média, de casa até a escola?<div className="new-inline"><NewMark label="Menos de 30 minutos"/><NewMark label="De 30 minutos a 1 hora"/><NewMark label="Mais de 1 hora"/></div></div>
      <div className="new-question">15. Você já repetiu algum ano?<div className="new-inline"><NewMark label="Não"/><NewMark label="Sim, uma vez"/><NewMark label="Sim, duas vezes ou mais"/></div></div>
      <div className="new-health-observation"><b>PARA USO DA ESCOLA</b><br/>Matrícula registrada no sistema em ____/____/______ por ______________________________ · Conferência da cota: ( ) comprovada ( ) não comprovada</div>
    </article>
    <article className="ficha-paper new-form-page new-health-page">
      <div className="new-topline"/>
      <header className="new-header"><img src="/ete-logo.svg" alt="ETE"/><div><h2>Ficha de saúde do(a) estudante</h2><p>Ensino Médio Integrado · Folha 3</p></div></header>
      <div className="new-health-notice">Esta folha fica guardada na escola. Os dados de saúde não entram no sistema.</div>
      <NewSection>1. ESTUDANTE</NewSection>
      <div className="new-grid two"><NewField label="ESCOLA TÉCNICA ESTADUAL" value="Maria José Vasconcelos"/><NewField label="Nº DE INSCRIÇÃO" value={data.protocol}/></div>
      <NewField label="NOME DO(A) ESTUDANTE" value={data.student}/>
      <div className="new-grid three"><NewField label="DATA DE NASCIMENTO" value={datePt(data.birth)}/><div className="new-field"><span>SEXO</span><div className="new-inline"><NewMark checked={data.sex === "Masculino"} label="M"/><NewMark checked={data.sex === "Feminino"} label="F"/></div></div><NewField label="FONE" value={data.phone}/></div>
      <NewSection>2. DADOS MÉDICOS</NewSection>
      <div className="new-grid three"><NewField label="SEGURO SAÚDE" value={data.healthInsurance}/><NewField label="MÉDICO CREDENCIADO"/><NewField label="HOSPITAL CREDENCIADO" value={data.hospital}/></div>
      <NewField label="HOSPITAL INDICADO PELA FAMÍLIA" value={data.familyHospital}/>
      <div className="new-question">Há alguma alergia medicamentosa?<div className="new-inline"><NewMark checked={data.allergy === "Sim"} label="Sim"/><NewMark checked={data.allergy === "Não"} label="Não"/><b>QUAL?</b><span>{fieldText(data.allergyDetails)}</span></div></div>
      <div className="new-question">Faz uso de alguma medicação controlada?<div className="new-inline"><NewMark checked={data.medication === "Sim"} label="Sim"/><NewMark checked={data.medication === "Não"} label="Não"/><b>QUAL?</b><span>{fieldText(data.medicationDetails)}</span><b>TIPO SANGUÍNEO</b><span>{fieldText(data.bloodType)} {fieldText(data.rhFactor)}</span></div></div>
      <NewField label="EM CASO DE EMERGÊNCIA, PROCURAR: (NOME)" value={data.emergencyName}/>
      <div className="new-grid two"><NewField label="PARENTESCO" value={data.emergencyRelation}/><NewField label="FONE" value={data.emergencyContact}/></div>
      <div className="new-question">Existe algum dado de saúde do(a) estudante que deva ser informado à escola?<div className="new-inline"><NewMark checked={data.healthNotes === "Sim"} label="Sim"/><NewMark checked={data.healthNotes === "Não"} label="Não"/><b>QUAL?</b><span>{fieldText(data.healthNotesDetails)}</span></div></div>
      <div className="new-health-blank"><div/><div/></div>
      {fieldText(data.finalObservation) && <div className="new-health-observation"><b>OBSERVAÇÃO:</b><br/>{fieldText(data.finalObservation)}</div>}
      <div className="new-health-date">______________________________, ____ de ______________________ de 20____.</div>
      <div className="new-health-sign">ASSINATURA DO(A) RESPONSÁVEL</div>
    </article>
    <article className="ficha-paper ficha-landscape"><div className="ficha-two">
      <section><Header title="Documentação para matrícula"/><F label="Nome completo">{student}</F><div className="ficha-grid"><F label="CPF">{formatCpf(data.cpf)}</F><F label="RG">{val(data.rg)} {data.rgIssuer}</F><F label="Curso">{val(data.course)}</F><F label="E-mail">{val(data.email)}</F><F label="Telefone">{val(data.phone)}</F></div><ol className="ficha-list">{[["certidao_nascimento","Certidão de nascimento (original ou cópia autenticada)"],["rg_cpf_estudante","Carteira de Identidade – RG"],["rg_cpf_estudante","Cadastro de pessoa física – CPF"],["ficha_matricula","Ficha de matrícula fornecida pela Secretaria da Escola"],["duas_fotos_3x4","02 fotos 3×4"],["comprovante_residencia","Comprovante de residência com CEP"],["cartao_vacina","Cópia do cartão de vacina atualizado"],["comprovante_renda","Comprovante de renda familiar, quando aplicável"],["comprovante_vulnerabilidade","Documento expedido para comprovar vulnerabilidade socioeconômica, quando aplicável"],["ficha_18","Ficha 18 referente à conclusão do ensino fundamental"]].map(([type,x])=><li key={x}><span className="ficha-check" style={{fontWeight:800,textAlign:"center"}}>{documentDelivered(type)}</span>{x}</li>)}</ol><p className="ficha-small"><b>Obs. 1:</b> O PDF original indica entrega obrigatória de documentos no ato da matrícula. <b>Obs. 2:</b> O modelo cita prazo de 29/01/2026 para a Ficha 18; confirmar a validade desse prazo antes do uso atual.</p><p className="ficha-center">{city}, {currentDate()}</p><div className="ficha-sign">Assinatura do responsável pelo(a) estudante</div></section>
      <section><Header title="Comprovante de matrícula estudantil"/><div className="ficha-callout"><F label="Nome completo">{student}</F><F label="CPF">{formatCpf(data.cpf)}</F><F label="RG">{val(data.rg)} {data.rgIssuer}</F><F label="Curso">{val(data.course)}</F><F label="E-mail">{val(data.email)}</F><F label="Telefone">{val(data.phone)}</F></div><div className="ficha-section">Entregue e conferido</div><ol className="ficha-list">{[["certidao_nascimento","Certidão de nascimento"],["rg_cpf_estudante","Carteira de Identidade – RG"],["rg_cpf_estudante","Cadastro de pessoa física – CPF"],["ficha_matricula","Ficha de matrícula da Secretaria"],["duas_fotos_3x4","02 fotos 3×4"],["comprovante_residencia","Comprovante de residência com CEP"],["cartao_vacina","Cartão de vacina atualizado"],["comprovante_renda","Comprovante de renda familiar"],["comprovante_vulnerabilidade","Documento de vulnerabilidade socioeconômica"],["ficha_18","Ficha 18"]].map(([type,x])=><li key={x}><span className="ficha-check" style={{fontWeight:800,textAlign:"center"}}>{documentDelivered(type)}</span>{x}</li>)}</ol><p className="ficha-small">Marque os documentos somente após conferência real.</p><p className="ficha-center">{city}, {currentDate()}</p><div className="ficha-sign">Assinatura e carimbo do(a) servidor(a) da unidade escolar</div></section>
    </div></article>
    <article className="ficha-paper ficha-image-consent"><Header title="Instrumento de concessão de imagem e som da voz"/><p className="ficha-legal ficha-consent-intro">Pelo presente instrumento, a Secretaria de Educação do Estado de Pernambuco, estabelecida na Av. Afonso Olindense, 1513 – Várzea – Recife/PE – CEP 50.810-000, denominada CESSIONÁRIA, e, de outro lado, o(a) estudante <b>{student}</b>, representado(a), quando necessário, por <b>{val(data.guardian)}</b>, firmam o presente instrumento.</p><p className="ficha-legal">CLÁUSULA 1: O(A) CEDENTE poderá participar de serviços caracteristicamente eventuais, como depoente ou figurante, em peças comerciais e programas institucionais no âmbito da Secretaria de Educação.</p><p className="ficha-legal">CLÁUSULA 2: O modelo anexado indica veiculação entre 2026 e 2029, em território nacional, por mídias eletrônicas, impressas e demais meios descritos no instrumento original.</p><p className="ficha-legal">CLÁUSULA 3: A autorização de uso de imagem e som da voz deve ser confirmada e assinada conforme a política institucional vigente.</p><p className="ficha-legal">CLÁUSULA 4: A utilização das obras produzidas deverá observar a finalidade e as condições do instrumento oficial. Esta prévia não substitui a revisão jurídica do documento original.</p><p className="ficha-center ficha-consent-date">{city}, {currentDate()}</p><div className="ficha-sign ficha-consent-signature">Cessionário: Secretaria de Educação de Pernambuco</div><div className="ficha-sign ficha-consent-signature">Cedente / responsável legal: {val(data.guardian)}</div><div className="ficha-section ficha-consent-summary">Resumo de contato</div><F label="Estudante">{student}</F><F label="Celular">{val(data.phone)}</F><F label="Endereço">{val(data.address)}, {val(data.neighborhood)}, {val(data.city)} - {val(data.state)}</F><F label="E-mail">{val(data.email)}</F><F label="Data de nascimento">{datePt(data.birth)}</F><F label="Escola">Escola Técnica Estadual Maria José Vasconcelos</F></article>
    <article className="ficha-paper ficha-blank-page" aria-label="Verso em branco para impressão frente e verso"></article>
    <article className="ficha-paper ficha-term"><img className="ficha-logo" src="/secretaria-educacao.svg" alt="Secretaria de Educação de Pernambuco"/><div className="ficha-school">ESCOLA TÉCNICA ESTADUAL MARIA JOSÉ VASCONCELOS<br/>Rua José Pereira de Mendonça, s/n, Santo Amaro II - Bezerros - PE<br/>INEP 26176211 e Cadastro Escolar E-201017</div><h2 className="ficha-title">Termo de compromisso<br/><span style={{fontSize:11}}>Responsabilidade compartilhada no processo educacional</span></h2><F label="Nome do estudante">{student}</F><F label="Matrícula"/><F label="Série/Ano">1º Ano - {val(data.course)}</F><p className="ficha-legal ficha-term-intro">Eu, <b>{val(data.guardian)}</b>, inscrito(a) no Cadastro de Pessoas Físicas (CPF) sob o nº <b>{formatCpf(data.guardianCpf)}</b>, contato telefônico <b>{val(data.phone)}</b>, residente e domiciliado(a) em <b>{val(data.address)} - {city} - {val(data.state)}</b>, responsável legal pelo(a) estudante acima identificado(a), declaro estar ciente e de acordo com os deveres da família em relação ao processo educacional, conforme os princípios estabelecidos pela Constituição Federal (arts. 205 e 229), pelo Estatuto da Criança e do Adolescente – ECA (Lei nº 8.069/1990), pelo Estatuto da Juventude (Lei nº 12.852/2013), pela Lei de Diretrizes e Bases da Educação Nacional – LDB (Lei nº 9.394/1996), pelo Programa Escola em Tempo Integral (Lei nº 14.640/2023), pela Política de Educação Integral (Lei Complementar nº 125/2008 e alterações) e pelas normas da Rede Estadual de Ensino de Pernambuco.</p><p><b>Comprometo-me a:</b></p><ol className="ficha-list ficha-legal">{["Acompanhar regularmente o desempenho acadêmico e a frequência escolar do(a) estudante, mantendo diálogo com a gestão sempre que necessário.","Zelar pela frequência e pontualidade; em caso de ausências, comunicar à escola situações imprevistas ou motivos de doença.","Estimular o uso do fardamento como forma de promover a segurança e a organização escolar.","Orientar e estimular a disciplina e o respeito às normas da escola, aos profissionais da educação e aos colegas.","Incentivar a participação e dedicação nas atividades complementares propostas pela escola, na perspectiva da Educação Integral.","Cumprir as orientações da escola, participar sempre que possível de projetos, reuniões e atendimentos e responder às comunicações enviadas.","Informar mudanças de endereço ou telefone, para manter atualizados os meios de contato com a família.","Atuar colaborativamente, apoiando o(a) estudante na rotina de estudos e na resolução de dificuldades."].map(x=><li key={x}>{x}</li>)}</ol><p className="ficha-small">Continua na próxima página.</p></article>
    <article className="ficha-paper ficha-term"><img className="ficha-logo" src="/secretaria-educacao.svg" alt="Secretaria de Educação de Pernambuco"/><div className="ficha-school">ESCOLA TÉCNICA ESTADUAL MARIA JOSÉ VASCONCELOS</div><h2 className="ficha-title">Termo de compromisso — continuação</h2><p className="ficha-legal">Declaro estar ciente de que a frequência escolar é obrigatória, com o mínimo de 75% dos 200 dias letivos; a família tem o dever legal de garantir condições para o desenvolvimento educacional do(a) estudante, incluindo comportamento adequado, zelo pelo patrimônio público, respeito aos servidores e participação nas atividades escolares. A família exerce papel essencial no processo de ensino-aprendizagem e contribui para a formação integral do(a) jovem.</p><p className="ficha-legal">Em caso de ausência ou descumprimento frequente dessas responsabilidades, a escola poderá tomar medidas previstas no Estatuto da Criança e do Adolescente (Lei nº 8.069/1990) e na Lei Estadual nº 12.280/2002, inclusive encaminhamentos aos órgãos competentes, visando à proteção integral e ao desenvolvimento da criança ou adolescente.</p><p className="ficha-legal">Fui informado(a) de que, conforme a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 – LGPD), este termo só poderá ser utilizado para finalidades legítimas e previamente informadas, relacionadas à vida escolar, como acompanhamento pedagógico, comunicação com a família e registro de responsabilidades. Entendo que a assinatura tem como finalidade somar esforços para o melhor desenvolvimento e desempenho escolar do(a) jovem sob minha responsabilidade.</p><p className="ficha-legal ficha-term-lgpd">Por fim, autorizo a coleta, o tratamento e o compartilhamento dos dados fornecidos em conformidade com as regras e princípios da LGPD.</p><p className="ficha-center ficha-term-date">{city}, 27 de outubro de 2026</p><div className="ficha-sign ficha-term-signature">Assinatura do(a) responsável legal</div><div className="ficha-sign ficha-term-signature">Assinatura do(a) gestor(a) escolar</div><p className="ficha-small ficha-center ficha-term-note">Prévia gerada a partir dos campos do sistema. Conferir o documento oficial antes de uso institucional.</p></article>
  <div className="new-appended-form">    <style>{`
      .new-appended-form, .new-appended-form * { font-family: 'Times New Roman', Times, serif !important; font-size: 10pt !important; }
      .new-appended-form { break-before: page; page-break-before: always; }
      .new-appended-form .new-form-page { box-sizing: border-box; width: 100%; min-height: 285mm; padding: 5mm !important; background: #fff; color: #172033; break-after: page; page-break-after: always; }
      .new-appended-form .new-back-page { break-after: auto; page-break-after: auto; }
      .new-appended-form .new-section { background: #000 !important; color: #fff !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      .new-appended-form .new-box.is-checked { background: #000 !important; color: #fff !important; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    `}</style>
    <article className="ficha-paper new-form-page new-enrollment-page">
      <div className="new-topline" />
      <header className="new-header">
        <img src="/ete-logo.svg" alt="ETE" />
        <div><h2>Ficha de matrícula</h2><p>Ensino Médio Integrado · Inscrição nº {fieldText(data.protocol)}</p></div>
        <div className="new-school-use">Uso da escola</div>
      </header>
      <NewSection>1. DADOS DO SISTEMA</NewSection>
      <div className="new-grid two"><NewField label="NOME (COMO NO DOCUMENTO)" value={data.student}/><NewField label="NOME SOCIAL" value={data.socialName}/></div>
      <div className="new-grid four"><NewField label="Nº DE INSCRIÇÃO" value={data.protocol}/><NewField label="CPF" value={data.cpf}/><NewField label="DATA DE NASCIMENTO" value={fieldText(data.birth) ? datePt(data.birth) : ""}/><NewField label="TURNO" value={data.shift}/></div>
      <div className="new-grid two"><NewField label="ESCOLA" value="Escola Técnica Estadual Maria José Vasconcelos"/><NewField label="COTA" value={data.cotista === "Sim" ? data.quota : "Não cotista"}/></div>
      <div className="new-grid three"><NewField label="CURSO" value={data.course}/><NewField label="E-MAIL CADASTRADO" value={data.email}/><NewField label="CELULAR CADASTRADO" value={data.phone}/></div>
      <NewSection>2. DADOS DO ESTUDANTE <small>(letra de forma; marque com X)</small></NewSection>
      <div className="new-inline">
        <b>SEXO</b><NewMark checked={data.sex === "Masculino"} label="Masculino"/><NewMark checked={data.sex === "Feminino"} label="Feminino"/>
        <b>COR OU RAÇA</b>{["Branca","Preta","Parda","Amarela","Indígena","Não declarada"].map(x=><NewMark key={x} checked={data.race === x} label={x}/>)}
      </div>
      <NewField label="RESPONSÁVEL I — NOME" value={data.mother}/>
      <NewField label="RESPONSÁVEL II — NOME" value={data.father}/>
      <div className="new-grid two"><NewField label="PROFISSÃO DO RESPONSÁVEL I" value={data.motherOccupation}/><NewField label="PROFISSÃO DO RESPONSÁVEL II" value={data.fatherOccupation}/></div>
      <div className="new-inline"><b>NACIONALIDADE</b><NewMark label="Brasileira"/><NewMark label="Estrangeira — país: ______________________________"/></div>
      <div className="new-grid two"><NewField label="MUNICÍPIO DE NASCIMENTO" value={data.birthplace}/><NewField label="UF" value={data.birthplaceUf}/></div>
      <div className="new-inline"><b>TEM DEFICIÊNCIA, TRANSTORNO OU ALTAS HABILIDADES?</b><NewMark checked={data.pcd === "Não"} label="Não"/><NewMark checked={data.pcd === "Sim"} label="Sim — marque abaixo:"/></div>
      <div className="new-options">{["Cegueira","Baixa visão","Surdez","Deficiência auditiva","Surdocegueira","Deficiência física","Deficiência intelectual","Deficiência múltipla","Autismo","Síndrome de Asperger","Síndrome de Rett","Transtorno desintegrativo","Altas habilidades","Síndrome de Down","Transt. globais do desenvolv."].map(x=><NewMark key={x} checked={data.pcd === "Sim" && (data.pcdType || "").toLowerCase().includes(x.toLowerCase())} label={x}/>)}</div>
      <NewSection>3. ENDEREÇO E CONTATO</NewSection>
      <div className="new-grid three"><NewField label="CEP" value={data.cep}/><NewField label="NÚMERO" /><NewField label="COMPLEMENTO"/></div>
      <NewField label="RUA, AVENIDA… (SEM O NÚMERO)" value={data.address}/>
      <div className="new-grid two"><NewField label="BAIRRO" value={data.neighborhood}/><NewField label="TELEFONE DE CONTATO (DDD + NÚMERO)" value={data.phone}/></div>
      <div className="new-grid three"><NewField label="MUNICÍPIO" value={data.city}/><NewField label="UF" value={data.state}/><div className="new-field"><span>ZONA ONDE MORA</span><div className="new-inline"><NewMark checked={data.residenceZone === "Urbana"} label="Urbana"/><NewMark checked={data.residenceZone === "Rural"} label="Rural"/></div></div></div>
      <NewSection>4. RESPONSÁVEL, ESCOLARIZAÇÃO E TRANSPORTE</NewSection>
      <div className="new-inline"><b>RESPONSÁVEL PELO ESTUDANTE</b><NewMark checked={data.guardianRelation === "Pai"} label="Pai"/><NewMark checked={data.guardianRelation === "Mãe"} label="Mãe"/><NewMark checked={!!data.guardianRelation && !["Pai","Mãe"].includes(data.guardianRelation)} label="Outra pessoa"/><NewMark label="O próprio estudante (18 anos ou mais)"/></div>
      <NewField label="NOME DO RESPONSÁVEL (SÓ SE OUTRA PESSOA)" value={data.guardianRelation && !["Pai","Mãe"].includes(data.guardianRelation) ? data.guardian : ""}/>
      <div className="new-grid two">
        <div className="new-field"><span>RECEBE ESCOLARIZAÇÃO EM OUTRO ESPAÇO?</span><div className="new-inline"><NewMark label="Não"/><NewMark label="Em hospital"/><NewMark label="Em domicílio"/></div></div>
        <div className="new-field"><span>USA TRANSPORTE ESCOLAR PÚBLICO?</span><div className="new-inline"><NewMark checked={!data.schoolTransportProvider || data.schoolTransportProvider === "Não"} label="Não"/><NewMark checked={data.schoolTransportProvider === "Estado"} label="Sim — Estado"/><NewMark checked={data.schoolTransportProvider === "Prefeitura"} label="Sim — Prefeitura"/></div></div>
      </div>
      <div className="new-field"><span>SE USA, QUAL (PODE MARCAR MAIS DE UM)</span><div className="new-options">{["Van/kombi","Micro-ônibus","Ônibus","Bicicleta","Tração animal","Outro rodoviário","Barco até 5","Barco 5 a 15","Barco 15 a 35","Barco acima de 35","Trem/metrô"].map(x=><NewMark key={x} checked={data.transport === "Sim" && (data.transportType || "").toLowerCase().includes(x.toLowerCase().split("/")[0])} label={x}/>)}</div></div>
      <NewSection>5. DOCUMENTOS <small>(a escola marca)</small></NewSection>
      <div className="new-doc-grid">{[[ "rg_cpf_estudante","Documento oficial com foto"],["rg_cpf_estudante","CPF"],["certidao_nascimento","Certidão de nascimento"],["duas_fotos_3x4","2 fotos 3x4"],["comprovante_residencia","Comprovante de residência com CEP"],["cartao_vacina","Cartão de vacinação"],["ficha_18","Histórico escolar (ou declaração de conclusão do 9º ano)"]].map(([type,label])=><NewMark key={label} checked={!!data.deliveredDocuments?.includes(type)} label={label}/>)}</div>
      <div className="new-signatures"><div>Assinatura do(a) responsável ou do(a) estudante maior de idade · data</div><div>Servidor(a) da escola (nome e matrícula) · data</div></div>
    </article>
    <article className="ficha-paper new-form-page new-back-page">
      <div className="new-topline"/>
      <header className="new-header"><img src="/ete-logo.svg" alt="ETE"/><div><h2>Ficha de matrícula</h2><p>QUESTIONÁRIO SOCIOECONÔMICO · Inscrição nº {data.protocol || "____________"}</p></div><div className="new-school-use">Uso da escola</div></header>
      <NewField label="ESTUDANTE" value={data.student}/>
      <NewSection>6. QUESTIONÁRIO SOCIOECONÔMICO <small>(preenchimento obrigatório; marque uma opção em cada linha)</small></NewSection>
      <div className="new-question">1. Qual seu Estado civil?<div className="new-inline">{["Solteiro","Casado","Desquitado","Viúvo","União Informal"].map(x=><NewMark key={x} checked={x === "Solteiro" ? /solteir/i.test(data.maritalStatus || "") : x === "Casado" ? /casad/i.test(data.maritalStatus || "") : x === "Desquitado" ? /desquit/i.test(data.maritalStatus || "") : x === "Viúvo" ? /vi[uú]v/i.test(data.maritalStatus || "") : /uni[aã]o|informal/i.test(data.maritalStatus || "")} label={x}/>)}</div></div>
      <div className="new-question">2. Qual a sua faixa de renda individual?<div className="new-options">{["Até R$ 500,00","De R$ 500,01 a R$ 1.000,00","De R$ 1.000,01 a R$ 3.000,00","De R$ 3.000,01 a R$ 6.000,00","De R$ 6.000,01 a R$ 9.000,00","Acima de R$ 9.000,00"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">3. Qual a sua faixa de renda familiar?<div className="new-options">{["Até R$ 500,00","De R$ 500,01 a R$ 1.000,00","De R$ 1.000,01 a R$ 3.000,00","De R$ 3.000,01 a R$ 6.000,00","De R$ 6.000,01 a R$ 9.000,00","Acima de R$ 9.000,00"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">4. Está trabalhando?<div className="new-inline"><NewMark label="Sim"/><NewMark label="Não"/></div></div>
      <div className="new-question">5. Se estiver trabalhando, está na área do curso?<div className="new-inline"><NewMark label="Sim"/><NewMark label="Não"/><NewMark label="Não estou trabalhando"/></div></div>
      <div className="new-question">6. Qual a importância de cada um dos fatores abaixo na determinação da sua escolha por este Curso?
        {["Amigos ou colegas já se matricularam nele","Gosto das atividades relacionadas ao curso","Pela oportunidade de emprego","Foi o curso em que consegui me matricular"].map(x=><div className="new-inline"><span style={{minWidth:"55%"}}>{x}</span><NewMark label="Muito"/><NewMark label="Alguma"/><NewMark label="Pouca"/></div>)}
      </div>
      <div className="new-question">7. Qual a sua ocupação principal?<div className="new-options">{["Funcionário Público","Empregado na iniciativa Privada","Autônomo","Produtor Rural","Empresário","Estudante","Do Lar","Aposentado"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">8. Qual o setor no qual você atua/trabalha?<div className="new-options">{["Não trabalho atualmente","Comércio","Indústria","Construção","Agricultura","Serviços","Outros"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">9. Que tipo de posição ou cargo que você exerce atualmente?<div className="new-options">{["Não trabalho atualmente","Estagiário","Administrativa","Supervisão ou Gerência","Diretoria (presidência/direção)","Geral/Superintendente/Proprietário"].map(x=><NewMark label={x}/>)}</div></div>
      <div className="new-question">10. Amigos ou colegas já matriculares nele?<div className="new-inline"><NewMark label="Muita"/><NewMark label="Alguma"/><NewMark label="Pouca"/></div></div>
      <div className="new-question">11. Você está satisfeito com:
        {["Sua vida profissional","Sua situação financeira","Sua vida social (amigos, família, etc.)"].map(x=><div className="new-inline"><span style={{minWidth:"55%"}}>{x}</span><NewMark label="Muito"/><NewMark label="Parcialmente"/><NewMark label="Pouco"/></div>)}
      </div>
      <div className="new-section" style={{background:"#edf1f5",color:"#18385f"}}>Perguntas do perfil de entrada</div>
      <div className="new-question">12. Até que série estudaram a sua mãe e o seu pai (ou as pessoas responsáveis por você)?
        {["Mãe ou responsável","Pai ou responsável"].map(x=><div className="new-question">{x}<div className="new-options">{["Não estudou ou não completou o 5º ano","Completou o 5º ano, mas não o 9º","Completou o 9º ano, mas não o ensino médio","Completou o ensino médio, mas não a faculdade","Completou a faculdade","Não sei"].map(y=><NewMark label={y}/>)}</div></div>)}
      </div>
      <div className="new-question">13. Na sua casa tem:
        <div className="new-inline"><span style={{minWidth:"48%"}}>Internet (wi-fi ou de celular) que você pode usar para estudar</span><NewMark label="Sim"/><NewMark label="Não"/></div>
        <div className="new-inline"><span style={{minWidth:"48%"}}>Computador ou notebook</span><NewMark label="Não tem"/><NewMark label="Tem um"/><NewMark label="Tem dois ou mais"/></div>
      </div>
      <div className="new-question">14. Quanto tempo você vai levar, em média, de casa até a escola?<div className="new-inline"><NewMark label="Menos de 30 minutos"/><NewMark label="De 30 minutos a 1 hora"/><NewMark label="Mais de 1 hora"/></div></div>
      <div className="new-question">15. Você já repetiu algum ano?<div className="new-inline"><NewMark label="Não"/><NewMark label="Sim, uma vez"/><NewMark label="Sim, duas vezes ou mais"/></div></div>
      <div className="new-health-observation"><b>PARA USO DA ESCOLA</b><br/>Matrícula registrada no sistema em ____/____/______ por ______________________________ · Conferência da cota: ( ) comprovada ( ) não comprovada</div>
    </article>
  </div>
  </div>;
}
