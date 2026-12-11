import { PDFDocument, StandardFonts, rgb, type PDFPage, type PDFFont } from 'pdf-lib';
import asset from '../assets/estado-oficial.pdf.asset.json';
import geometry from './state-pdf-geometry.json';
import { socioeconomicLines } from './socioeconomic';
import type { StudentInfo } from './types';
export const stateTemplateUrl = asset.url;
type Rect = number[];
type PdfTextSpan = { text?: string; box: number[] };
const upper = (v: string | undefined) => (v ?? '').trim().toLocaleUpperCase('pt-BR');
const normalize = (v: string) => upper(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function write(page: PDFPage,font: PDFFont,value: string | undefined,box: Rect) {
 const [x,top,right,bottom]=box;
 if(x===undefined||top===undefined||right===undefined||bottom===undefined||!value?.trim()) return;
 const text=upper(value).replace(/[\r\n]+/g,' ');
 let size=Math.min(10,bottom-top-3);
 try { size=Math.min(size,(right-x-6)/Math.max(font.widthOfTextAtSize(text,1),1)); }
 catch { throw new Error('Um campo contém caracteres não suportados pelo PDF oficial. Revise o cadastro antes de imprimir.'); }
 if(size<4) throw new Error('Um campo é longo demais para o espaço do formulário ESTADO. Revise-o antes de imprimir.');
 page.drawText(text,{x:x+3,y:page.getHeight()-bottom+Math.max(2,(bottom-top-size)/2),size,font,color:rgb(0,0,0)});
}
function grid(page:PDFPage,font:PDFFont,value:string|undefined,rects:Rect[],_label:string) {
 // O formulário oficial tem quantidade fixa de quadrinhos. Quando o texto
 // exceder o espaço, imprime somente o trecho que cabe, sem bloquear a ficha.
 const chars=Array.from(upper(value).replace(/\s+/g,' ').trim()).slice(0,rects.length);
 rects.forEach((r,i)=>{ const c=chars[i]; if(!c||c===' ')return; const [x,top,right,bottom]=r; if(x===undefined||top===undefined||right===undefined||bottom===undefined)return;
  const size=Math.min(10,(right-x)-3); const width=font.widthOfTextAtSize(c,size);
  page.drawText(c,{x:x+(right-x-width)/2,y:page.getHeight()-bottom+(bottom-top-size)/2+1,size,font,color:rgb(0,0,0)});
 });
}
function mark(page:PDFPage,r:Rect|undefined) {
 if(!r)return;const [x,top,right,bottom]=r;if(x===undefined||top===undefined||right===undefined||bottom===undefined)return;
 page.drawRectangle({x:x+0.4,y:page.getHeight()-bottom+0.4,width:right-x-0.8,height:bottom-top-0.8,color:rgb(0,0,0)});
}
function boxes(pageIndex:number,top:number,minX=0,maxX=600) {
 return (geometry[pageIndex]?.rects ?? []).filter(r=>Math.abs((r[1]??-999)-top)<0.1 && (r[0]??0)>=minX && (r[2]??600)<=maxX).sort((a,b)=>(a[0]??0)-(b[0]??0));
}
export function socioeconomicSelectionRects(answers: StudentInfo['socioeconomic']) {
 const squares=(geometry[1]?.rects??[]).filter(r=>Math.abs((r[2]??0)-(r[0]??0)-9)<0.01 && Math.abs((r[3]??0)-(r[1]??0)-9)<0.01);
 let offset=0;const selected:Rect[]=[];
 socioeconomicLines.forEach(line=>{const options=squares.slice(offset,offset+line.options.length);offset+=line.options.length;const index=answers?.[line.key];if(index!==undefined){const r=options[index];if(r)selected.push(r);}});
 return selected;
}
export async function generateStatePdf(student:StudentInfo,template?: Uint8Array):Promise<Uint8Array> {
 let source=template;
 if(!source){const response=await fetch(stateTemplateUrl);if(!response.ok)throw new Error('Não foi possível carregar o PDF oficial ESTADO. Tente novamente.');source=new Uint8Array(await response.arrayBuffer());}
 const doc=await PDFDocument.load(source);const [front,back,health]=doc.getPages();
 if(!front||!back||!health||doc.getPageCount()!==3)throw new Error('O modelo ESTADO deve conter as três páginas oficiais.');
 // O PDF original contém avisos de TREINO. Removemos visualmente apenas esses
 // textos, usando as caixas extraídas do próprio PDF; os campos e quadrinhos oficiais
 // permanecem intactos.
 const pageList=[front,back,health];
 pageList.forEach((page,index)=>{
  const spans=(geometry[index]?.spans ?? []) as PdfTextSpan[];
  if(spans.some((span)=>String(span.text ?? '').startsWith('TREINO —'))){
   page.drawRectangle({x:30,y:page.getHeight()-33,width:535.28,height:15,color:rgb(1,1,1)});
  }
  spans.filter((span)=>String(span.text ?? '').includes('TREINO DA MATRÍCULA 2027')).forEach((span)=>{
   const [x0,y0,x1,y1]=span.box;
   if(x0!==undefined&&y0!==undefined&&x1!==undefined&&y1!==undefined&&[x0,y0,x1,y1].every(Number.isFinite)){
    page.drawRectangle({x:x0,y:page.getHeight()-y1,width:x1-x0,height:y1-y0,color:rgb(1,1,1)});
   }
  });
 });
 const font=await doc.embedFont(StandardFonts.HelveticaBold);
 const field=(p:PDFPage,v:string|undefined,x:number,y:number,right:number,bottom:number)=>write(p,font,v,[x,y,right,bottom]);
 const date=student.birthDate.replace(/^(\d{4})-(\d{2})-(\d{2})$/,'$3/$2/$1');
 field(front,student.protocol,194,72,305,82);field(back,student.protocol,190,72,301,82);
 const fields:[string|undefined,number,number,number,number][]=[
 [student.fullName,30,128,355.87,142],[student.socialName,361.87,128,559.28,142],
 [student.protocol,30,153,152.46,167],[student.cpf,158.46,153,291.64,167],[date,297.64,153,409.4,167],[student.shift,415.4,153,559.28,167],
 ['Escola Técnica Estadual Maria José Vasconcelos',30,178,355.87,192],[student.quotaType,361.87,178,559.28,192],
 [student.course,30,203,216.7,217],[student.email,222.7,203,430.81,217],[student.phone,436.81,203,559.28,217]];
 fields.forEach(([v,x,y,r,b])=>field(front,v,x,y,r,b));
 const g=(v:string|undefined,tops:number[],min=0,max=600,label='campo')=>grid(front,font,v,tops.flatMap(t=>boxes(0,t,min,max)),label);
 g(student.mother.name,[260.5,277.5],0,600,'Nome da mãe');g(student.father.name,[304,321],0,600,'Nome do pai');
 g(student.mother.occupation,[347.5],0,295,'Profissão da mãe');g(student.father.occupation,[347.5],295,600,'Profissão do pai');
 g(student.placeOfBirth,[389],0,515,'Naturalidade');g(student.placeOfBirthUf,[389],515,600,'UF de nascimento');
 const address=student.address.match(/^(.+?),\s*(\d+[^,]*|s\/?n)\s*(?:,\s*(.*))?$/i);
 const street=address?.[1]??student.address.split(',')[0]?.trim() ?? '';
 const complement=address?.[3]??student.address.split(',').slice(1).join(',').trim();
 g(student.cep.replace(/\D/g,''),[502],0,160,'CEP');g(student.residenceNumber || address?.[2],[502],160,270,'Número da residência');g(complement,[502],270,600,'Complemento do endereço');
 g(street,[528.5],0,600,'Logradouro');g(student.neighborhood,[555],0,375,'Bairro');g(student.phone.replace(/\D/g,''),[555],375,600,'Telefone');
 const ufByName:Record<string,string>={ACRE:"AC",ALAGOAS:"AL",AMAPA:"AP",AMAZONAS:"AM",BAHIA:"BA",CEARA:"CE",DISTRITOFEDERAL:"DF",ESPIRITOSANTO:"ES",GOIAS:"GO",MARANHAO:"MA",MATOGROSSO:"MT",MATOGROSSODOSUL:"MS",MINASGERAIS:"MG",PARA:"PA",PARAIBA:"PB",PARANA:"PR",PERNAMBUCO:"PE",PIAUI:"PI",RIODEJANEIRO:"RJ",RIOGRANDEDONORTE:"RN",RIOGRANDEDOSUL:"RS",RONDONIA:"RO",RORAIMA:"RR",SANTACATARINA:"SC",SAOPAULO:"SP",SERGIPE:"SE",TOCANTINS:"TO"};
 const validUfs=new Set(Object.values(ufByName));
 const cleanUf=(value:string|undefined)=>{const normalized=normalize(value??"").replace(/[^A-Z]/g,"");return validUfs.has(normalized)?normalized:ufByName[normalized]??"";};
 const cityAsUf=cleanUf(student.city);
 const savedUf=cleanUf(student.uf);
 const pdfCity=cityAsUf&&!savedUf?(student.uf||""):student.city;
 const pdfUf=savedUf||cityAsUf;
 g(pdfCity,[581.5],0,375,'Município');g(pdfUf,[581.5],375,425,'UF');
 const choose=(labels:readonly string[],v:string|undefined,top:number,min=0,max=600)=>{if(!v)return;const index=labels.findIndex(l=>normalize(l)===normalize(v));if(index>=0)mark(front,boxes(0,top,min,max)[index]);};
 choose(['Brasileira','Estrangeira'],student.nationality || 'Brasileira',365.5);
 choose(['Não','Em hospital','Em domicílio'],student.schoolingElsewhere,667.5,0,200);
 if(student.nationality === 'Estrangeira') field(front,student.country,255,365.5,559.28,376);
 choose(['Masculino','Feminino'],student.gender,237,0,180);choose(['Branca','Preta','Parda','Amarela','Indígena','Não declarada'],student.race==='Não declarada'?undefined:student.race,237,180);
 if(typeof student.isPcd==='boolean')choose(['Não','Sim'],student.isPcd?'Sim':'Não',407);
 const disability=['Cegueira','Baixa visão','Surdez','Deficiência auditiva','Surdocegueira','Deficiência física','Deficiência intelectual','Deficiência múltipla','Autismo','Síndrome de Asperger','Síndrome de Rett','Transtorno desintegrativo','Altas habilidades','Síndrome de Down','Transt. globais do desenvolv.'];
 const ds=[422,434.5,447,459.5].flatMap(t=>boxes(0,t));disability.forEach((l,i)=>{if(student.isPcd&&normalize(student.pcdType??'')===normalize(l))mark(front,ds[i]);});
 choose(['Urbana','Rural'],student.residenceZone,584);
 if(student.guardian.name){const relation=student.guardian.relationship;const index=relation==='Pai'?0:relation==='Mãe'?1:2;mark(front,boxes(0,617)[index]);if(index===2)g(student.guardian.name,[640.5],0,600,'Nome do responsável legal');}
 // Neither nationality nor schooling elsewhere is inferred from birth place or health data.
 choose(['Não','Estado','Prefeitura'],student.schoolTransportProvider,667.5,290);
 if(student.usesSchoolTransport){const transport=student.transportType==='Van'?'Van/kombi':student.transportType==='Outro'?'Outro rodoviário':student.transportType;choose(['Van/kombi','Micro-ônibus','Ônibus','Bicicleta','Tração animal','Outro rodoviário'],transport,689.5);}
 const delivered=student.documents.filter(d=>d.status==='Entregue'||d.status==='Conferido').map(d=>d.type);
 const documents=['rg_cpf_estudante','rg_cpf_estudante','certidao_nascimento','duas_fotos_3x4','comprovante_residencia','cartao_vacina','ficha_18'];
 const docBoxes=[736,748.5,761].flatMap(t=>boxes(0,t));documents.forEach((d,i)=>{if(delivered.some(type=>type===d))mark(front,docBoxes[i]);});
 field(back,student.fullName,75,94,565,107);socioeconomicSelectionRects(student.socioeconomic).forEach(r=>mark(back,r));
 field(health,'Escola Técnica Estadual Maria José Vasconcelos',30,158,355.87,172);field(health,student.protocol,361.87,158,559.28,172);field(health,student.fullName,30,185,559.28,199);
 field(health,date,30,218,185,234);field(health,student.phone,308.35,218,565,234);
 const hs=student.health;const hchoice=(value:boolean|undefined,top:number)=>{if(typeof value==='boolean')mark(health,boxes(2,top)[value?0:1]);};
 if(student.gender==='Masculino'||student.gender==='Feminino')mark(health,boxes(2,219.5)[student.gender==='Masculino'?0:1]);
 if(hs){field(health,typeof hs.hasHealthInsurance==='boolean'?(hs.hasHealthInsurance?'Sim':'Não'):undefined,30,277,200,290);field(health,hs.insuranceName,386.85,277,565,290);field(health,hs.indicatedHospital,30,313,565,326);
 hchoice(hs.hasDrugAllergy,350);if(hs.hasDrugAllergy)field(health,hs.drugAllergyDetails,158,348,565,361);
 hchoice(hs.hasControlledMedication,386);if(hs.hasControlledMedication)field(health,hs.controlledMedicationDetails,158,384,395,397);
 field(health,hs.bloodType==='Não informado'?undefined:hs.bloodType,404.7,389,565,407);
 field(health,hs.emergencyContactName,30,421,565,435);field(health,hs.emergencyContactRelationship,30,457,290,470);field(health,hs.emergencyContactPhone,297.64,457,565,470);
 hchoice(hs.hasOtherHealthCondition,494);if(hs.hasOtherHealthCondition)field(health,hs.otherHealthConditionDetails,158,492,565,506);}
 doc.setTitle('Ficha de matrícula ESTADO');doc.setSubject('Ficha oficial, questionário socioeconômico e ficha de saúde');
 return doc.save();
}
/** Opens the generated ESTADO PDF in an in-page viewer, without navigating away.
 * The visible <object> uses the browser PDF viewer; a hidden iframe is kept only
 * as a print target for browsers that expose window.print() on PDF frames. */
export async function openStatePdf(student:StudentInfo) {
 const bytes=await generateStatePdf(student);
 const blob=new Blob([new Uint8Array(bytes)],{type:'application/pdf'});
 const url=URL.createObjectURL(blob);
 const overlay=document.createElement('div');
 overlay.setAttribute('role','dialog');
 overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-label','Pré-visualização da ficha ESTADO');
 Object.assign(overlay.style,{
  position:'fixed',inset:'0',zIndex:'2147483647',display:'flex',
  flexDirection:'column',background:'#374151',overflow:'hidden'
 });
 const toolbar=document.createElement('div');
 Object.assign(toolbar.style,{
  display:'flex',flex:'0 0 auto',alignItems:'center',justifyContent:'space-between',gap:'12px',
  padding:'10px 16px',background:'#fff',color:'#111827',
  fontFamily:'Arial,sans-serif',fontSize:'14px',minHeight:'54px',boxSizing:'border-box'
 });
 const caption=document.createElement('strong');
 caption.textContent='Pré-visualização — Ficha ESTADO';
 const actions=document.createElement('div');
 Object.assign(actions.style,{display:'flex',gap:'8px',flexWrap:'wrap'});
 const printButton=document.createElement('button');
 printButton.type='button';
 printButton.textContent='Imprimir';
 Object.assign(printButton.style,{padding:'9px 16px',border:'0',borderRadius:'6px',background:'#123d76',color:'#fff',fontWeight:'700',cursor:'pointer'});
 const closeButton=document.createElement('button');
 closeButton.type='button';
 closeButton.textContent='Fechar';
 Object.assign(closeButton.style,{padding:'9px 16px',border:'1px solid #9ca3af',borderRadius:'6px',background:'#fff',color:'#111827',fontWeight:'700',cursor:'pointer'});
 const viewer=document.createElement('object');
 viewer.type='application/pdf';
 viewer.data=url+'#toolbar=1&navpanes=0&view=FitH';
 viewer.setAttribute('aria-label','Documento PDF ESTADO');
 Object.assign(viewer.style,{display:'block',width:'100%',height:'calc(100vh - 54px)',flex:'1 1 auto',minHeight:'0',border:'0',background:'#fff'});
 const fallback=document.createElement('div');
 Object.assign(fallback.style,{padding:'24px',background:'#fff',color:'#111827',fontFamily:'Arial,sans-serif',textAlign:'center'});
 fallback.textContent='Seu navegador não conseguiu exibir o PDF nesta janela. ';
 const download=document.createElement('a');
 download.href=url;
 download.download='ficha-matricula-estado.pdf';
 download.textContent='Clique aqui para baixar a ficha';
 Object.assign(download.style,{color:'#123d76',fontWeight:'700',textDecoration:'underline'});
 fallback.appendChild(download);
 viewer.appendChild(fallback);
 const printFrame=document.createElement('iframe');
 printFrame.title='Destino de impressão da ficha ESTADO';
 Object.assign(printFrame.style,{position:'absolute',width:'1px',height:'1px',border:'0',opacity:'0',pointerEvents:'none'});
 let disposed=false;
 const cleanup=()=>{
  if(disposed)return;
  disposed=true;
  printButton.removeEventListener('click',print);
  closeButton.removeEventListener('click',cleanup);
  window.removeEventListener('keydown',onKey);
  overlay.remove();
  URL.revokeObjectURL(url);
 };
 const print=()=>{
  try {
   printFrame.contentWindow?.focus();
   printFrame.contentWindow?.print();
  } catch {
   window.alert('Não foi possível iniciar a impressão neste navegador. Baixe o PDF e imprima o arquivo.');
  }
 };
 const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')cleanup();};
 printButton.addEventListener('click',print);
 closeButton.addEventListener('click',cleanup);
 window.addEventListener('keydown',onKey);
 actions.append(printButton,closeButton);
 toolbar.append(caption,actions);
 overlay.append(toolbar,viewer,printFrame);
 document.body.appendChild(overlay);
 // Set the sources after attachment so Chromium initializes its native PDF viewer.
 viewer.data=url+'#toolbar=1&navpanes=0&view=FitH';
 printFrame.src=url;
}
