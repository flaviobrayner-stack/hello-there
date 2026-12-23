import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileCheck2,
  FileText,
  Filter,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
  AlertCircle,
  CircleHelp,
  Printer,
  RefreshCw,
  History,
  ShieldAlert,
  Edit,
  Eye,
  FileCheck,
  UserCheck,
  Trash2,
  Ticket,
} from "lucide-react";

import {
  StudentInfo,
  UserProfile,
  AuditLog,
  GeneratedDocumentRecord,
  EnrollmentData,
  studentToEnrollmentData,
} from "../lib/types";
import {
  initialStudents,
  initialUsers,
  initialAuditLogs,
  initialGeneratedDocuments,
  availableCourses,
} from "../lib/mock-data";
import { maskCpfPrivate } from "../lib/mask";
import { getProfile, getStoredSession, signIn, signOut, saveEnrollment, deleteEnrollment, listEnrollments, createStaffUser, listStaffUsers, manageStaffUser, sendPasswordRecovery, consumeAuthRedirect, updatePassword, type SupabaseSession } from "../lib/supabase";
import { DashboardCharts } from "../components/dashboard-charts";
import { CallDispatch } from "../components/call-dispatch";
import { openStatePdf } from "../lib/state-pdf";
import { EnrollmentWizard } from "../components/enrollment-wizard";
import { AdminUsersDialog } from "../components/admin-users-dialog";
import { AuditLogsModal } from "../components/audit-logs-modal";
import { DocumentConferenceModal } from "../components/document-conference-modal";
import {
  EnrollmentDocumentPreview,
  type EnrollmentDocumentData,
} from "../components/enrollment-document-preview";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Sistema de Matrícula 2026 — ETE Maria José Vasconcelos" },
    { name: "description", content: "Gestão de matrículas, documentação e atendimento escolar da ETE Maria José Vasconcelos em 2026." },
    { property: "og:title", content: "Sistema de Matrícula 2026 — ETE Maria José Vasconcelos" },
    { property: "og:description", content: "Gestão de matrículas, documentação e atendimento escolar da ETE Maria José Vasconcelos em 2026." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

type Section =
  "dashboard" | "chamada" | "matriculas" | "nova" | "saude-emergencia" | "documentos" | "documentos-gerados" | "configuracoes";

function StatusBadge({ status }: { status: StudentInfo["status"] }) {
  const styles = {
    Concluída: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    "Em análise": "bg-amber-50 text-amber-700 ring-amber-200",
    Rascunho: "bg-slate-100 text-slate-600 ring-slate-200",
    Cancelada: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        styles[status] || styles["Rascunho"]
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string | number;
  note: string;
  icon: typeof Users;
  tone?: "blue" | "green" | "amber" | "violet" | "rose";
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    violet: "bg-violet-50 text-violet-700",
    rose: "bg-rose-50 text-rose-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={19} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{note}</p>
    </div>
  );
}

function toEnrollmentDocumentPreviewData(s: StudentInfo): EnrollmentDocumentData {
  const blood = s.health.bloodType || "Não informado";
  const bloodType = blood === "Não informado" ? "" : blood.slice(0, -1);
  const rhFactor = blood.endsWith("+") ? "POSITIVO" : blood.endsWith("-") ? "NEGATIVO" : "";
  const raw = {
    protocol: s.protocol,
    enrollmentDate: s.createdAt,
    responsibleStaff: s.responsibleStaff,
    academicYear: String(s.academicYear),
    yearOfEntry: s.yearOfEntry,
    previousClass: s.previousClass,
    shift: s.shift,
    age: String(s.age || ""),
    nisNumber: s.nisNumber,
    student: s.fullName,
    socialName: s.socialName,
    cpf: s.cpf,
    rg: s.rg,
    rgIssuer: s.rgIssuer,
    birth: s.birthDate,
    birthplace: s.placeOfBirth,
    birthplaceUf: s.placeOfBirthUf,
    sex: s.gender,
    maritalStatus: s.maritalStatus,
    phone: s.phone,
    email: s.email,
    address: s.address,
    residenceNumber: s.residenceNumber,
    neighborhood: s.neighborhood,
    city: s.city,
    state: s.uf,
    residenceZone: s.residenceZone,
    schoolTransportProvider: s.schoolTransportProvider || (s.usesSchoolTransport ? "Estado" : "Não"),
    cep: s.cep,
    race: s.race,
    pcd: s.isPcd ? "Sim" : "Não",
    pcdType: s.pcdType,
    transport: s.usesSchoolTransport ? "Sim" : "Não",
    transportType: s.transportType,
    schoolOrigin: s.previousSchool,
    shirtSize: s.uniformSize,
    bolsaFamilia: s.receivesBolsaFamilia ? "Sim" : "Não",
    course: s.course,
    quota: s.quotaType,
    cotista: s.isQuota ? "Sim" : "Não",
    mother: s.mother.name,
    motherAddress: s.mother.address,
    motherCpf: s.mother.cpf,
    motherRg: s.mother.rg,
    motherRgIssuer: s.mother.rgIssuer,
    motherPhone: s.mother.phone,
    motherEmail: s.mother.email,
    motherOccupation: s.mother.occupation,
    motherWorkplace: s.mother.workplace,
    motherWorkPhone: s.mother.workPhone,
    father: s.father.name,
    fatherAddress: s.father.address,
    fatherCpf: s.father.cpf,
    fatherRg: s.father.rg,
    fatherRgIssuer: s.father.rgIssuer,
    fatherPhone: s.father.phone,
    fatherEmail: s.father.email,
    fatherOccupation: s.father.occupation,
    fatherWorkplace: s.father.workplace,
    fatherWorkPhone: s.father.workPhone,
    guardian: s.guardian.name,
    guardianRelation: s.guardian.relationship === "Outro" && s.guardian.relationshipOther
      ? s.guardian.relationshipOther
      : s.guardian.relationship,
    guardianCpf: s.guardian.cpf,
    guardianRg: s.guardian.rg,
    guardianRgIssuer: s.guardian.rgIssuer,
    guardianPhone: s.guardian.phone,
    guardianEmail: s.guardian.email,
    guardianAddress: s.guardian.address,
    guardianOccupation: s.guardian.occupation,
    healthInsurance: s.health.hasHealthInsurance ? "Sim" : "Não",
    hospital: s.health.insuranceName,
    familyHospital: s.health.indicatedHospital,
    allergy: s.health.hasDrugAllergy ? "Sim" : "Não",
    allergyDetails: s.health.drugAllergyDetails,
    medication: s.health.hasControlledMedication ? "Sim" : "Não",
    medicationDetails: s.health.controlledMedicationDetails,
    bloodType,
    rhFactor,
    emergencyContact: s.health.emergencyContactPhone,
    emergencyName: s.health.emergencyContactName,
    emergencyRelation: s.health.emergencyContactRelationship,
    emergencyUseGuardian: s.health.useGuardianAsEmergencyContact ? "Sim" : "Não",
    healthNotes: s.health.hasOtherHealthCondition ? "Sim" : "Não",
    healthNotesDetails: s.health.otherHealthConditionDetails,
    finalObservation: s.health.finalObservation,
    deliveredDocuments: s.documents.filter((d) => d.status === "Entregue" || d.status === "Conferido").map((d) => d.type),
  };
  // Com exactOptionalPropertyTypes, campos sem valor são omitidos em vez de
  // receberem undefined explicitamente.
  return Object.fromEntries(
    Object.entries(raw).filter(([, value]) => value !== undefined),
  ) as EnrollmentDocumentData;
}

function Index() {
  const [statePdfStudent, setStatePdfStudent] = useState<StudentInfo | null>(null);
  const [authSession, setAuthSession] = useState<SupabaseSession | null>(() => getStoredSession());
  const [authReady, setAuthReady] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [passwordSetup, setPasswordSetup] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    let cancelled = false;
    consumeAuthRedirect().then((result) => {
      if (cancelled || !result) return;
      setAuthSession(result.session);
      setPasswordSetup(true);
      setAuthReady(true);
    }).catch((error) => {
      if (!cancelled) { setAuthError(error instanceof Error ? error.message : "O link não é válido."); setAuthReady(true); }
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const session = getStoredSession();
    if (!session) {
      setAuthReady(true);
      return () => { cancelled = true; };
    }
    getProfile(session).then((profile) => {
      if (cancelled) return;
      setUsers([profile]);
      listStaffUsers(session).then((staff) => { if (!cancelled) setUsers(staff); }).catch(() => undefined);
      setCurrentUserId(profile.id);
      listEnrollments(session).then((rows) => { if (!cancelled) setStudents(rows); }).catch((error) => {
        if (!cancelled) setNotice(error instanceof Error ? "Não foi possível carregar matrículas: " + error.message : "Não foi possível carregar as matrículas salvas.");
      });
    }).catch(async () => {
      await signOut(session).catch(() => undefined);
      if (!cancelled) setAuthSession(null);
    }).finally(() => {
      if (!cancelled) setAuthReady(true);
    });
    return () => { cancelled = true; };
  }, []);

  // App State
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [currentUserId, setCurrentUserId] = useState<string>("usr-admin-1");
  const [students, setStudents] = useState<StudentInfo[]>(initialStudents);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [generatedDocs, setGeneratedDocs] = useState<GeneratedDocumentRecord[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem("matricula2026.generatedDocs");
        if (stored !== null) return JSON.parse(stored) as GeneratedDocumentRecord[];
      } catch {
        // Se o histórico local estiver inválido, inicia com os dados de demonstração.
      }
    }
    return initialGeneratedDocuments;
  });
  const [documentPendingDeletion, setDocumentPendingDeletion] = useState<GeneratedDocumentRecord | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem("matricula2026.generatedDocs", JSON.stringify(generatedDocs));
    } catch {
      // O navegador pode bloquear armazenamento local; a exclusão continua válida na tela atual.
    }
  }, [generatedDocs]);

  // Navigation & Filtering
  const [section, setSection] = useState<Section>("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [healthSearch, setHealthSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [quotaFilter, setQuotaFilter] = useState("all");

  // Selection & Editing
  const [editingStudent, setEditingStudent] = useState<StudentInfo | null>(null);
  const [conferencingStudent, setConferencingStudent] = useState<StudentInfo | null>(null);
  const [studentPendingDeletion, setStudentPendingDeletion] = useState<StudentInfo | null>(null);
  const [isDeletingStudent, setIsDeletingStudent] = useState(false);
  const [deletionError, setDeletionError] = useState("");
  const deletionInFlight = useRef(false);

  // Modals
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [selectedPdfEnrollment, setSelectedPdfEnrollment] = useState<EnrollmentData>(() =>
    studentToEnrollmentData(initialStudents[0]!),
  );
  const [usersDialogOpen, setUsersDialogOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [refreshingSystem, setRefreshingSystem] = useState(false);

  // App Settings (Configurações)
  const [settings, setSettings] = useState({
    protocolFormat: "MAT-2026-XXXX",
    googleDriveFolderId: "1ete-maria-jose-vasconcelos-2026-drive-folder",
    blockers: ["certidao_nascimento", "rg_cpf_estudante", "rg_cpf_responsavel"],
    ficha18GracePeriod: true,
    mandatoryImageTerm: true,
    bundleMode: "pacote_unico", // ou "arquivos_separados"
    field373Title: "Responsável Financeiro Adicional / Contato Secundário",
  });

  // Current logged in user object
  const currentUser = useMemo(() => {
    return users.find((u) => u.id === currentUserId) || users[0]!;
  }, [users, currentUserId]);

  const isAdmin = currentUser.role === "admin";

  // Filtered Students list
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        `${s.protocol} ${s.fullName} ${s.cpf} ${s.course} ${s.status} ${s.guardian.name}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCourse = courseFilter === "all" || s.course === courseFilter;
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      const matchesQuota = quotaFilter === "all" || s.quotaType === quotaFilter;

      return matchesSearch && matchesCourse && matchesStatus && matchesQuota;
    });
  }, [students, search, courseFilter, statusFilter, quotaFilter]);

  // O dashboard considera matrículas concluídas; rascunhos são exibidos separadamente.
  const metrics = useMemo(() => {
    const concluidasStudents = students.filter((s) => s.status === "Concluída");
    const total = concluidasStudents.length;
    const concluidas = total;
    const analise = students.filter((s) => s.status === "Em análise").length;
    const rascunhos = students.filter((s) => s.status === "Rascunho").length;
    const cotistas = concluidasStudents.filter((s) => s.isQuota).length;
    const naoCotistas = total - cotistas;

    let semFotos = 0;
    let semFicha18 = 0;
    let docsCompletos = 0;

    concluidasStudents.forEach((s) => {
      const delivered = s.documents.filter(
        (d) => d.status === "Entregue" || d.status === "Conferido",
      ).length;
      if (delivered === s.documents.length) docsCompletos++;

      const fotoDoc = s.documents.find((d) => d.type === "duas_fotos_3x4");
      if (fotoDoc && fotoDoc.status === "Pendente") semFotos++;

      const f18Doc = s.documents.find((d) => d.type === "ficha_18");
      if (f18Doc && f18Doc.status === "Pendente") semFicha18++;
    });

    return {
      total,
      concluidas,
      analise,
      rascunhos,
      cotistas,
      naoCotistas,
      semFotos,
      semFicha18,
      docsCompletos,
      docsPendentes: total - docsCompletos,
    };
  }, [students]);

  // Atualiza os dados persistidos no Supabase sem encerrar a sessão.
  const handleRefreshSystem = async () => {
    if (!authSession || refreshingSystem) return;
    setRefreshingSystem(true);
    try {
      const profile = await getProfile(authSession);
      const rows = await listEnrollments(authSession);
      const staff = await listStaffUsers(authSession).catch(() => []);
      setUsers(staff.length ? staff : [profile]);
      setCurrentUserId(profile.id);
      setStudents(rows);
      setNotice(`Sistema atualizado: ${rows.length} matrícula(s) carregada(s) do banco.`);
    } catch (error) {
      setNotice(error instanceof Error
        ? `Não foi possível atualizar o sistema: ${error.message}`
        : "Não foi possível atualizar o sistema. Verifique a conexão.");
    } finally {
      setRefreshingSystem(false);
    }
  };

  // Handle Save / Update Student
  const handleSaveStudent = async (savedStudent: StudentInfo, isDraft: boolean) => {
    if (!authSession) { setNotice("Entre com uma conta autorizada para gravar no banco."); return; }
    let persistedRows: StudentInfo[];
    try {
      setNotice(isDraft ? "Gravando rascunho no Supabase…" : "Salvando e concluindo matrícula no Supabase…");
      const result = await saveEnrollment(authSession, savedStudent, isDraft);
      // A lista inteira é substituída pela leitura mais recente do banco.
      // Isso impede que um estado antigo do navegador sobrescreva a conferência.
      persistedRows = await listEnrollments(authSession);
      const persistedStudent = persistedRows.find((item) => item.id === result.id);
      if (!persistedStudent) {
        throw new Error("A matrícula foi gravada, mas não apareceu na releitura do banco. Nenhum checklist local será considerado salvo.");
      }
      savedStudent = persistedStudent;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Não foi possível gravar no Supabase.");
      return;
    }
    const updatedList = persistedRows!;

    setStudents(updatedList);
    setEditingStudent(null);
    setSection("matriculas");

    // Add Audit Log
    const newLog: AuditLog = {
      id: "log-" + Date.now(),
      action: isDraft ? "Salvamento de Rascunho" : "Conclusão de Matrícula",
      actor: currentUser.name,
      targetId: savedStudent.protocol,
      targetName: savedStudent.fullName,
      timestamp:
        new Date().toLocaleDateString("pt-BR") + " " + new Date().toLocaleTimeString("pt-BR"),
      details: isDraft
        ? `Rascunho atualizado com ${savedStudent.documents.filter((d) => d.status === "Entregue").length} documentos`
        : `Matrícula concluída no curso de ${savedStudent.course}`,
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    setNotice(
      isDraft
        ? `Rascunho de ${savedStudent.fullName} salvo com sucesso.`
        : `Matrícula ${savedStudent.protocol} (${savedStudent.fullName}) concluída com sucesso!`,
    );
  };

  // Excluir matrícula após confirmação explícita do usuário.
  const handleDeleteStudent = async (student: StudentInfo) => {
    if (deletionInFlight.current) return;
    setDeletionError("");
    if (!authSession) {
      setDeletionError("Entre com uma conta autorizada para excluir a matrícula.");
      return;
    }
    deletionInFlight.current = true;
    setIsDeletingStudent(true);
    try {
      await deleteEnrollment(authSession, student.id);
    } catch (error) {
      const message = "Não foi possível excluir a matrícula. " + (error instanceof Error ? error.message : "Verifique sua conexão e tente novamente.");
      setDeletionError(message);
      setNotice(message);
      return;
    } finally {
      deletionInFlight.current = false;
      setIsDeletingStudent(false);
    }
    setStudents((prev) => prev.filter((item) => item.id !== student.id));
    setGeneratedDocs((prev) => prev.filter((doc) => doc.enrollmentId !== student.protocol));
    setAuditLogs((prev) => [
      {
        id: "log-" + Date.now(),
        action: "Exclusão de Matrícula",
        actor: currentUser.name,
        targetId: student.protocol,
        targetName: student.fullName,
        timestamp: new Date().toLocaleDateString("pt-BR") + " " + new Date().toLocaleTimeString("pt-BR"),
        details: "Matrícula removida após confirmação do usuário.",
      },
      ...prev,
    ]);
    if (editingStudent?.id === student.id) setEditingStudent(null);
    if (conferencingStudent?.id === student.id) setConferencingStudent(null);
    setStudentPendingDeletion(null);
    setNotice(`Matrícula ${student.protocol} — ${student.fullName} excluída.`);
  };

  // Open PDF for a student
  const handleOpenPdfForStudent = (s: StudentInfo) => {
    setStatePdfStudent(s);
    setSelectedPdfEnrollment(studentToEnrollmentData(s));
    setPdfDialogOpen(true);

    // Record generation
    const newGen: GeneratedDocumentRecord = {
      id: "gdoc-" + Date.now(),
      enrollmentId: s.protocol,
      studentName: s.fullName,
      documentType: "Pacote Completo",
      templateVersion: "Ficha Ok 2026 v1.2",
      googleDocUrl: `https://docs.google.com/document/d/mock-${s.protocol}/edit`,
      pdfUrl: `https://drive.google.com/file/d/mock-${s.protocol}.pdf/view`,
      generatedAt:
        new Date().toLocaleDateString("pt-BR") +
        " " +
        new Date().toLocaleTimeString("pt-BR").slice(0, 5),
      generatedBy: currentUser.name,
      status: "Concluído",
    };
    setGeneratedDocs((prev) => [newGen, ...prev]);
  };

  // Excluir um registro individual do histórico após confirmação na interface.
  const handleDeleteGeneratedDocument = (doc: GeneratedDocumentRecord) => {
    setGeneratedDocs((prev) => prev.filter((item) => item.id !== doc.id));
    setAuditLogs((prev) => [
      {
        id: "log-" + Date.now(),
        action: "Exclusão de Documento Gerado",
        actor: currentUser.name,
        targetId: doc.enrollmentId,
        targetName: doc.studentName,
        timestamp: new Date().toLocaleDateString("pt-BR") + " " + new Date().toLocaleTimeString("pt-BR"),
        details: `Registro "${doc.documentType}" (${doc.id}) removido do histórico de documentos gerados.`,
      },
      ...prev,
    ]);
    setNotice(`Documento da matrícula ${doc.enrollmentId} removido do histórico.`);
  };

  // CSV Export
  const handleExportCsv = () => {
    const headers = [
      "Protocolo",
      "Nome",
      "CPF (Mascarado)",
      "Curso",
      "Turno",
      "Cota",
      "Status",
      "Data",
      "Responsavel_Legal",
      "Telefone",
    ];

    const rows = filteredStudents.map((s) => [
      s.protocol,
      `"${s.fullName}"`,
      s.cpf ? maskCpfPrivate(s.cpf) : "Nao informado",
      `"${s.course}"`,
      s.shift,
      `"${s.quotaType}"`,
      s.status,
      s.createdAt.split(" ")[0],
      `"${s.guardian.name}"`,
      s.guardian.phone,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Matriculas_ETE_2026_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setNotice(`${filteredStudents.length} registros exportados para CSV com CPF protegido.`);
  };


  // Exporta todos os os dados da ficha de matrícula (Impressão 1) para Excel.
  // Usa a lista completa carregada do banco, sem aplicar os filtros da tela.
  const handleExportExcel = () => {
    if (!students.length) {
      setNotice("Não há matrículas carregadas para exportar.");
      return;
    }

    const columns: Array<{ key: string; label: string }> = [
      { key: "protocol", label: "Protocolo" },
      { key: "enrollmentDate", label: "Data da matrícula" },
      { key: "responsibleStaff", label: "Servidor responsável pelo cadastro" },
      { key: "academicYear", label: "Ano letivo" },
      { key: "yearOfEntry", label: "Ano de ingresso" },
      { key: "previousClass", label: "Turma anterior" },
      { key: "shift", label: "Turno" },
      { key: "age", label: "Idade" },
      { key: "nisNumber", label: "NIS" },
      { key: "student", label: "Nome do estudante" },
      { key: "socialName", label: "Nome social" },
      { key: "cpf", label: "CPF do estudante" },
      { key: "rg", label: "RG do estudante" },
      { key: "rgIssuer", label: "Órgão expedidor do RG" },
      { key: "birth", label: "Data de nascimento" },
      { key: "birthplace", label: "Naturalidade" },
      { key: "birthplaceUf", label: "UF de naturalidade" },
      { key: "sex", label: "Sexo" },
      { key: "maritalStatus", label: "Estado civil" },
      { key: "nationality", label: "Nacionalidade" },
      { key: "country", label: "País" },
      { key: "schoolingElsewhere", label: "Escolarização em outro espaço" },
      { key: "phone", label: "Telefone do estudante" },
      { key: "email", label: "E-mail do estudante" },
      { key: "address", label: "Endereço do estudante" },
      { key: "residenceNumber", label: "Número da residência" },
      { key: "neighborhood", label: "Bairro" },
      { key: "city", label: "Cidade de residência" },
      { key: "state", label: "UF de residência" },
      { key: "residenceZone", label: "Zona de residência" },
      { key: "schoolTransportProvider", label: "Transporte escolar público" },
      { key: "cep", label: "CEP" },
      { key: "race", label: "Raça/cor" },
      { key: "pcd", label: "Pessoa com deficiência" },
      { key: "pcdType", label: "Tipo de deficiência" },
      { key: "transport", label: "Utiliza transporte escolar" },
      { key: "transportType", label: "Tipo de transporte" },
      { key: "schoolOrigin", label: "Escola de origem" },
      { key: "shirtSize", label: "Tamanho da camisa" },
      { key: "bolsaFamilia", label: "Recebe Bolsa Família" },
      { key: "course", label: "Curso" },
      { key: "quota", label: "Tipo de cota" },
      { key: "cotista", label: "Cotista" },
      { key: "mother", label: "Nome da mãe" },
      { key: "motherAddress", label: "Endereço da mãe" },
      { key: "motherCpf", label: "CPF da mãe" },
      { key: "motherRg", label: "RG da mãe" },
      { key: "motherRgIssuer", label: "Órgão expedidor RG da mãe" },
      { key: "motherPhone", label: "Telefone da mãe" },
      { key: "motherEmail", label: "E-mail da mãe" },
      { key: "motherOccupation", label: "Profissão da mãe" },
      { key: "motherWorkplace", label: "Local de trabalho da mãe" },
      { key: "motherWorkPhone", label: "Telefone de trabalho da mãe" },
      { key: "father", label: "Nome do pai" },
      { key: "fatherAddress", label: "Endereço do pai" },
      { key: "fatherCpf", label: "CPF do pai" },
      { key: "fatherRg", label: "RG do pai" },
      { key: "fatherRgIssuer", label: "Órgão expedidor RG do pai" },
      { key: "fatherPhone", label: "Telefone do pai" },
      { key: "fatherEmail", label: "E-mail do pai" },
      { key: "fatherOccupation", label: "Profissão do pai" },
      { key: "fatherWorkplace", label: "Local de trabalho do pai" },
      { key: "fatherWorkPhone", label: "Telefone de trabalho do pai" },
      { key: "guardian", label: "Nome do responsável legal" },
      { key: "guardianRelation", label: "Parentesco do responsável" },
      { key: "guardianCpf", label: "CPF do responsável" },
      { key: "guardianRg", label: "RG do responsável" },
      { key: "guardianRgIssuer", label: "Órgão expedidor RG do responsável" },
      { key: "guardianPhone", label: "Telefone do responsável" },
      { key: "guardianEmail", label: "E-mail do responsável" },
      { key: "guardianAddress", label: "Endereço do responsável" },
      { key: "guardianOccupation", label: "Profissão do responsável" },
      { key: "healthInsurance", label: "Possui plano de saúde" },
      { key: "hospital", label: "Nome do plano de saúde" },
      { key: "familyHospital", label: "Hospital indicado" },
      { key: "allergy", label: "Possui alergia medicamentosa" },
      { key: "allergyDetails", label: "Detalhes da alergia" },
      { key: "medication", label: "Usa medicação controlada" },
      { key: "medicationDetails", label: "Detalhes da medicação" },
      { key: "bloodType", label: "Tipo sanguíneo" },
      { key: "rhFactor", label: "Fator RH" },
      { key: "emergencyContact", label: "Telefone de emergência" },
      { key: "emergencyName", label: "Nome do contato de emergência" },
      { key: "emergencyRelation", label: "Parentesco do contato de emergência" },
      { key: "emergencyUseGuardian", label: "Responsável como contato de emergência" },
      { key: "healthNotes", label: "Possui outra condição de saúde" },
      { key: "healthNotesDetails", label: "Detalhes de saúde" },
      { key: "finalObservation", label: "Observações finais de saúde" },
      { key: "deliveredDocuments", label: "Documentos entregues/conferidos" },
      { key: "documentChecklist", label: "Situação de cada documento" },
      { key: "socioeconomic", label: "Dados socioeconômicos" },
    ];

    const escapeHtml = (value: unknown) => {
      const text = Array.isArray(value) ? value.join("; ") : value && typeof value === "object" ? JSON.stringify(value) : String(value ?? "");
      const safe = /^[=+@\\-\\t\\r]/.test(text) ? "'" + text : text;
      return safe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    };

    const rows = students.map((student) => {
      const preview = toEnrollmentDocumentPreviewData(student) as Record<string, unknown>;
      const data: Record<string, unknown> = {
        ...preview,
        nationality: student.nationality ?? "",
        country: student.country ?? "",
        schoolingElsewhere: student.schoolingElsewhere ?? "",
        documentChecklist: student.documents.map((doc) => `${doc.name}: ${doc.status}`).join(" | "),
        socioeconomic: student.socioeconomic ?? {},
      };
      return columns.map((column) => `<td>${escapeHtml(data[column.key])}</td>`).join("");
    });

    const table = `<html><head><meta charset="utf-8" /></head><body><table border="1"><thead><tr>${columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row}</tr>`).join("")}</tbody></table></body></html>`;
    const blob = new Blob(["\\uFEFF", table], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Matriculas_ETEMJV_Impressao_1_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setNotice(`${students.length} matrícula(s) exportada(s) para Excel com os dados da Impressão 1.`);
  };

  // Navigation Items
  const navItems = [
    { id: "dashboard" as const, label: "Visão geral", icon: LayoutDashboard },
    { id: "chamada" as const, label: "Chamada de Matrículas", icon: Ticket },
    { id: "matriculas" as const, label: "Matrículas", icon: GraduationCap },
    { id: "saude-emergencia" as const, label: "Pesquisa de Saúde e Emergência", icon: HeartPulse },
    { id: "documentos" as const, label: "Documentação oficial", icon: FileText },
    {
      id: "documentos-gerados" as const,
      label: "Documentos gerados",
      icon: History,
    },
    { id: "configuracoes" as const, label: "Configurações", icon: Settings2 },
  ];

  const title =
    section === "dashboard"
      ? "Painel Administrativo"
      : section === "chamada"
        ? "Chamada de Matrículas"
      : section === "matriculas"
        ? "Gestão de Matrículas"
        : section === "nova"
          ? editingStudent
            ? `Editar Matrícula: ${editingStudent.protocol}`
            : "Nova Matrícula 2026"
          : section === "saude-emergencia"
          ? "Pesquisa de Saúde e Emergência"
          : section === "documentos"
            ? "Central de Documentação (Ficha Ok 2026)"
            : section === "documentos-gerados"
              ? "Histórico de Documentos Gerados"
              : "Configurações do Sistema";

  if (!authReady) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">Verificando sessão segura…</div>;
  }

  if (passwordSetup && authSession) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl">
          <img src="/ete-logo.svg" alt="ETE Maria José Vasconcelos" className="mx-auto mb-4 h-20 w-20 rounded-xl object-contain" />
          <h1 className="text-center text-2xl font-bold text-slate-900">Defina sua senha</h1>
          <p className="mt-2 text-center text-sm text-slate-500">Crie uma senha para acessar o Sistema de Matrícula 2026.</p>
          <form className="mt-6 space-y-4" onSubmit={async (event) => {
            event.preventDefault(); setAuthError("");
            if (newPassword.length < 8) { setAuthError("A senha deve ter pelo menos 8 caracteres."); return; }
            if (newPassword !== confirmPassword) { setAuthError("As senhas não coincidem."); return; }
            setAuthBusy(true);
            try {
              await updatePassword(authSession, newPassword);
              await signOut(authSession).catch(() => undefined);
              setAuthSession(null); setPasswordSetup(false); setNewPassword(""); setConfirmPassword("");
              setAuthError("Senha criada com sucesso. Entre com seu e-mail e a nova senha.");
            } catch (error) {
              setAuthError(error instanceof Error ? error.message : "Não foi possível definir a senha.");
            } finally { setAuthBusy(false); }
          }}>
            <label className="block text-sm font-semibold text-slate-700">Nova senha<input type="password" required minLength={8} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="Mínimo de 8 caracteres" /></label>
            <label className="block text-sm font-semibold text-slate-700">Confirme a senha<input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="Digite a senha novamente" /></label>
            {authError && <p role="alert" className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{authError}</p>}
            <button disabled={authBusy} className="w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-60">{authBusy ? "Salvando senha…" : "Salvar senha"}</button>
          </form>
        </section>
      </main>
    );
  }

  if (!authSession) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl">
          <img src="/ete-logo.svg" alt="ETE Maria José Vasconcelos" className="mx-auto mb-4 h-24 w-24 rounded-xl object-contain" />
          <h1 className="text-center text-2xl font-bold text-slate-900">Sistema de Matrícula 2026</h1>
          <p className="mt-2 text-center text-sm text-slate-500">Entre com seu e-mail e senha cadastrados.</p>
          <form className="mt-6 space-y-4" onSubmit={async (event) => {
            event.preventDefault();
            setAuthBusy(true);
            setAuthError("");
            try {
              const result = await signIn(authEmail, authPassword);
              setAuthSession(result.session);
              setUsers([result.profile]);
              listStaffUsers(result.session).then(setUsers).catch(() => undefined);
              setCurrentUserId(result.profile.id);
              setStudents([]);
              listEnrollments(result.session).then(setStudents).catch((error) => {
                setNotice(error instanceof Error ? "Login concluído, mas não foi possível carregar matrículas: " + error.message : "Login concluído, mas não foi possível carregar as matrículas.");
              });
              setAuditLogs([]);
              setGeneratedDocs([]);
              setAuthPassword("");
            } catch (error) {
              setAuthError(error instanceof Error ? error.message : "Não foi possível entrar. Confira e-mail e senha.");
            } finally {
              setAuthBusy(false);
            }
          }}>
            <label className="block text-sm font-semibold text-slate-700">E-mail
              <input type="email" required autoComplete="username" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="seuemail@exemplo.com" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">Senha
              <input type="password" required autoComplete="current-password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="Digite sua senha" />
            </label>
            {authError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{authError}</p>}
            <button disabled={authBusy} className="w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-60">{authBusy ? "Validando acesso…" : "Entrar"}</button>
            <button type="button" disabled={authBusy || !authEmail.trim()} onClick={async () => {
              setAuthBusy(true);
              setAuthError("");
              try {
                await sendPasswordRecovery(authEmail.trim(), "https://matriculaetemjv.lovable.app");
                setAuthError("Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.");
              } catch (error) {
                setAuthError(error instanceof Error ? error.message : "Não foi possível solicitar a recuperação de senha.");
              } finally {
                setAuthBusy(false);
              }
            }} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-60">Esqueci minha senha</button>
          </form>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">Acesso restrito a usuários ativos cadastrados pela administração.</p>
        </section>
      </main>
    );
  }



  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[84px] items-center gap-3 border-b border-slate-100 px-6">
          <img src="/ete-logo.svg" alt="Logo ETE" className="h-12 w-12 shrink-0 rounded-lg object-contain" />
          <div>
            <p className="text-sm font-bold tracking-tight">
              Matrícula <span className="text-blue-700">2026</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500">ETE Maria José Vasconcelos</p>
          </div>
          <button
            onClick={() => setMobileMenu(false)}
            className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-4 pt-6">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Menu principal
          </p>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSection(item.id);
                  setEditingStudent(null);
                  setMobileMenu(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                  section === item.id
                    ? "bg-blue-50 text-blue-800 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon size={18} />
                {item.label}
                {item.id === "matriculas" && (
                  <span className="ml-auto rounded-md bg-white px-2 py-0.5 text-xs text-slate-500 border border-slate-200">
                    {students.filter((s) => s.status === "Concluída").length}
                  </span>
                )}
                {item.id === "documentos-gerados" && (
                  <span className="ml-auto rounded-md bg-white px-2 py-0.5 text-xs text-slate-500 border border-slate-200">
                    {generatedDocs.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Admin Tools Shortcut */}
        <div className="px-4 pt-6">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Controle & Auditoria
          </p>
          <div className="mt-2 space-y-1">
            {isAdmin ? (
              <>
                <button
                  onClick={() => setUsersDialogOpen(true)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Users size={16} /> Gestão de Usuários
                </button>
                <button
                  onClick={() => setAuditModalOpen(true)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <ShieldAlert size={16} /> Logs de Auditoria ({auditLogs.length})
                </button>
              </>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-500">
                <span className="font-bold block text-slate-700">Modo Operador</span>
                Usuários e auditoria restritos ao perfil Admin.
              </div>
            )}
          </div>
        </div>

      </aside>

      {mobileMenu && (
        <button
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          aria-label="Fechar menu"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Main Content Area */}
      <main className="min-h-screen lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-7 lg:px-10">
          <div className="flex items-center gap-3">
            <img src="/ete-logo.svg" alt="ETE Maria José Vasconcelos" className="hidden h-10 w-10 shrink-0 rounded-lg object-contain sm:block" />
            <div className="hidden text-sm font-semibold text-blue-900 xl:block">ETE Maria José Vasconcelos</div>
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Abrir menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Início</span>
                <span>/</span>
                <span className="font-medium text-slate-600">{title}</span>
              </div>
              <h1 className="mt-0.5 text-lg font-bold tracking-tight">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleRefreshSystem}
              disabled={!authSession || refreshingSystem}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              title="Buscar novamente os dados salvos no Supabase"
            >
              <RefreshCw size={15} className={refreshingSystem ? "animate-spin" : ""} />
              <span className="hidden sm:inline">{refreshingSystem ? "Atualizando…" : "Atualizar sistema"}</span>
              <span className="sm:hidden">{refreshingSystem ? "…" : "Atualizar"}</span>
            </button>
            {/* Quick action: Converter em PDF */}
            <button
              onClick={() => {
                if (students[0]) handleOpenPdfForStudent(students[0]);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 transition shadow-xs"
              title="Converter matrícula selecionada em PDF"
            >
              <Printer size={15} />
              <span className="hidden sm:inline">Converter em</span> PDF
            </button>

            {/* Nova matrícula button */}
            {section !== "nova" && (
              <button
                onClick={() => {
                  setEditingStudent(null);
                  setSection("nova");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-blue-700/20 hover:bg-blue-800 transition"
              >
                <Plus size={15} />
                <span className="hidden sm:inline">Nova Matrícula</span>
              </button>
            )}

            <div className="hidden h-9 w-px bg-slate-200 sm:block" />

            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-slate-900">{currentUser.name}</p>
              <p className="text-[11px] text-slate-500 capitalize">
                {currentUser.role === "admin"
                  ? "Administrador do Sistema"
                  : "Operador de Matrícula"}
              </p>
            </div>

            <button
              type="button"
              onClick={async () => {
                setAuthBusy(true);
                try {
                  await signOut(authSession);
                } finally {
                  setAuthSession(null);
                  setAuthPassword("");
                  setAuthError("");
                  setPasswordSetup(false);
                  setUsers([]);
                  setCurrentUserId("");
                  setStudents([]);
                  setAuditLogs([]);
                  setGeneratedDocs([]);
                  setEditingStudent(null);
                  setConferencingStudent(null);
                  setStudentPendingDeletion(null);
                  setUsersDialogOpen(false);
                  setAuditModalOpen(false);
                  setSection("dashboard");
                  setAuthBusy(false);
                }
              }}
              disabled={authBusy}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
              title="Encerrar sessão e entrar com outro usuário"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </header>

        {/* Body Container */}
        <div className="mx-auto max-w-[1440px] p-4 sm:p-7 lg:p-10">
          {/* Notifications */}
          {notice && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 shadow-xs">
              <CheckCircle2 size={17} className="shrink-0" />
              <span>{notice}</span>
              <button
                className="ml-auto text-xs font-bold hover:underline"
                onClick={() => setNotice("")}
              >
                Dispensar
              </button>
            </div>
          )}

          {section === "chamada" && <CallDispatch />}

          {/* 1. SECTION: DASHBOARD */}
          {section === "dashboard" && (
            <div className="space-y-7">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-sm font-medium text-blue-700">
                    Ano Letivo 2026 · Painel Administrativo Seguro
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl text-slate-900">
                    Visão Geral das Matrículas
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
                    Acompanhamento em tempo real de matrículas, cotas afirmativas, conferência de
                    documentos e alertas de pendências.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingStudent(null);
                      setSection("nova");
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-700/15 hover:bg-blue-800 transition"
                  >
                    <Plus size={18} />
                    Nova matrícula
                  </button>
                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <ArrowDownToLine size={16} />
                    Exportar CSV
                  </button>
                  <button
                    onClick={handleExportExcel}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                    title="Exportar todas as matrículas com os dados da Impressão 1 para Excel"
                  >
                    <ArrowDownToLine size={16} />
                    Exportar para Excel
                  </button>
                </div>
              </div>

              {/* Cards Grid */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <MetricCard
                  label="Total de Matrículas"
                  value={metrics.total}
                  note="Somente matrículas concluídas"
                  icon={GraduationCap}
                  tone="blue"
                />
                <MetricCard
                  label="Rascunhos"
                  value={metrics.rascunhos}
                  note="Cadastros ainda não concluídos"
                  icon={FileText}
                  tone="violet"
                />
                <MetricCard
                  label="Documentação Completa"
                  value={metrics.docsCompletos}
                  note={`${Math.round((metrics.docsCompletos / (metrics.total || 1)) * 100)}% das matrículas 100% conferidas`}
                  icon={CheckCircle2}
                  tone="green"
                />
                <MetricCard
                  label="Alunos sem Fotos 3×4"
                  value={metrics.semFotos}
                  note="Alerta: Fotos pendentes de entrega"
                  icon={FileCheck2}
                  tone="amber"
                />
                <MetricCard
                  label="Alunos sem Ficha 18"
                  value={metrics.semFicha18}
                  note="Histórico fundamental com prazo"
                  icon={Clock3}
                  tone="rose"
                />
              </div>

              {/* Recharts Analytics */}
              <DashboardCharts students={students.filter((s) => s.status === "Concluída")} />

              {/* Tabela de Matrículas Recentes */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 p-5 gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">Matrículas Recentes Concluídas</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Últimas matrículas finalizadas pela equipe escolar
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setStatusFilter("Concluída");
                      setSection("matriculas");
                    }}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900"
                  >
                    Ver todas as {metrics.concluidas} matrículas concluídas <ArrowRight size={15} />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Protocolo / Estudante</th>
                        <th className="px-4 py-3">Curso</th>
                        <th className="px-4 py-3">Cota</th>
                        <th className="px-4 py-3">Documentos</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.filter((s) => s.status === "Concluída").slice(0, 5).map((s) => {
                        const delivered = s.documents.filter(
                          (d) => d.status === "Entregue" || d.status === "Conferido",
                        ).length;
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/70 transition">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-slate-800">{s.fullName}</p>
                              <p className="mt-0.5 text-xs text-slate-400 font-mono">
                                {s.protocol} · CPF: {maskCpfPrivate(s.cpf)}
                              </p>
                            </td>
                            <td className="px-4 py-4 text-slate-600">{s.course}</td>
                            <td className="px-4 py-4">
                              <span className="text-xs font-semibold text-slate-700">
                                {s.quotaType}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <span className="font-bold text-slate-800">
                                {delivered}/{s.documents.length}
                              </span>
                              <span className="ml-1 text-xs text-slate-400">entregues</span>
                            </td>
                            <td className="px-4 py-4">
                              <StatusBadge status={s.status} />
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenPdfForStudent(s)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                  title="Converter em PDF / Imprimir"
                                >
                                  <Printer size={13} />
                                  PDF
                                </button>
                                <button
                                  onClick={async () => {
                                    if (!authSession) { setNotice("Entre com uma conta autorizada para editar a matrícula."); return; }
                                    try {
                                      const freshRows = await listEnrollments(authSession);
                                      const freshStudent = freshRows.find((item) => item.id === s.id);
                                      if (!freshStudent) throw new Error("Matrícula não encontrada na releitura do banco.");
                                      setStudents(freshRows);
                                      setEditingStudent(freshStudent);
                                      setSection("nova");
                                    } catch (error) {
                                      setNotice(error instanceof Error ? error.message : "Não foi possível carregar a matrícula atualizada.");
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                  title="Editar"
                                >
                                  <Edit size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. SECTION: MATRÍCULAS LIST WITH ADVANCED FILTERS */}
          {section === "matriculas" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Registros de Matrículas</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Consulta, busca, filtros de cotas e conferência individual de documentos
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingStudent(null);
                      setSection("nova");
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-700/20 hover:bg-blue-800 transition"
                  >
                    <Plus size={16} /> Nova Matrícula
                  </button>
                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <ArrowDownToLine size={15} /> Exportar
                  </button>
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar por nome, CPF (completo ou parcial), protocolo ou responsável legal..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Filtrar por Curso
                    </label>
                    <select
                      value={courseFilter}
                      onChange={(e) => setCourseFilter(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="all">Todos os Cursos</option>
                      {availableCourses.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Filtrar por Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="all">Todos os Status</option>
                      <option value="Concluída">Concluída</option>
                      <option value="Em análise">Em análise</option>
                      <option value="Rascunho">Rascunho</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                      Filtrar por Cota
                    </label>
                    <select
                      value={quotaFilter}
                      onChange={(e) => setQuotaFilter(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="all">Todas as Cotas</option>
                      <option value="Não cotista">Não cotista</option>
                      <option value="Escola Pública">Escola Pública</option>
                      <option value="Renda">Renda</option>
                      <option value="Vulnerabilidade">Vulnerabilidade</option>
                      <option value="PCD">PCD</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-3.5">Protocolo / Estudante</th>
                        <th className="px-4 py-3.5">Curso & Turno</th>
                        <th className="px-4 py-3.5">Cota</th>
                        <th className="px-4 py-3.5">Documentos</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Ações Oficiais</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((s) => {
                        const delivered = s.documents.filter(
                          (d) => d.status === "Entregue" || d.status === "Conferido",
                        ).length;
                        const pct = Math.round((delivered / s.documents.length) * 100);

                        return (
                          <tr key={s.id} className="hover:bg-slate-50/70 transition">
                            <td className="px-5 py-4">
                              <p className="font-bold text-slate-900">{s.fullName}</p>
                              <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 font-mono">
                                <span>{s.protocol}</span>
                                <span>·</span>
                                <span>CPF: {maskCpfPrivate(s.cpf)}</span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <p className="font-semibold text-slate-800">{s.course}</p>
                              <p className="text-xs text-slate-500">{s.shift}</p>
                            </td>
                            <td className="px-4 py-4">
                              <span className="font-medium text-xs text-slate-700">
                                {s.quotaType}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                                  <div
                                    className="h-full rounded-full bg-blue-700"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-xs font-bold text-slate-700">{pct}%</span>
                              </div>
                              <span className="text-[11px] text-slate-400">
                                {delivered}/{s.documents.length} itens
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <StatusBadge status={s.status} />
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Converter em PDF */}
                                <button
                                  onClick={() => handleOpenPdfForStudent(s)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition shadow-xs"
                                  title="Converter em PDF / Imprimir"
                                >
                                  <Printer size={13} />
                                  PDF
                                </button>

                                {/* Conferência de Documentos */}
                                <button
                                  onClick={async () => {
                                    if (!authSession) { setNotice("Entre com uma conta autorizada para consultar a conferência."); return; }
                                    try {
                                      const freshRows = await listEnrollments(authSession);
                                      const freshStudent = freshRows.find((item) => item.id === s.id);
                                      if (!freshStudent) throw new Error("Matrícula não encontrada na releitura do banco.");
                                      setStudents(freshRows);
                                      setConferencingStudent(freshStudent);
                                    } catch (error) {
                                      setNotice(error instanceof Error ? error.message : "Não foi possível carregar a conferência atualizada.");
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition shadow-xs"
                                  title="Conferir Documentos"
                                >
                                  <FileCheck size={13} />
                                  Conferir
                                </button>

                                {/* Editar */}
                                <button
                                  onClick={() => {
                                    setEditingStudent(s);
                                    setSection("nova");
                                  }}
                                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 transition"
                                  title="Editar Matrícula"
                                >
                                  <Edit size={14} />
                                </button>
                                {/* Excluir — disponível para qualquer usuário; exige confirmação */}
                                <button
                                  onClick={() => { setDeletionError(""); setStudentPendingDeletion(s); }}
                                  disabled={isDeletingStudent}
                                  className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-700 hover:bg-rose-50 transition"
                                  title="Excluir Matrícula"
                                  aria-label={`Excluir matrícula ${s.protocol}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {filteredStudents.length === 0 && (
                    <div className="p-10 text-center text-xs text-slate-500">
                      Nenhuma matrícula encontrada com os filtros informados.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Pesquisa de saúde e emergência — consulta os dados já cadastrados na matrícula */}
          {section === "saude-emergencia" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white">
                    <HeartPulse size={25} />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Pesquisa de Saúde e Emergência</h2>
                    <p className="mt-1 text-sm text-slate-600">Pesquise um aluno para consultar informações de saúde e localizar o contato de emergência.</p>
                  </div>
                </div>
                <div className="relative mt-5">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    value={healthSearch}
                    onChange={(e) => setHealthSearch(e.target.value)}
                    placeholder="Digite nome, número da matrícula ou CPF..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    aria-label="Pesquisar aluno para consulta de saúde e emergência"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">Informações exibidas conforme os dados disponíveis no cadastro.</p>
              </div>

              {(() => {
                const query = healthSearch.trim().toLocaleLowerCase("pt-BR");
                const matches = query
                  ? students.filter((student) =>
                      [student.fullName, student.socialName || "", student.protocol, student.cpf]
                        .some((value) => value.toLocaleLowerCase("pt-BR").includes(query)),
                    )
                  : [];
                if (!query) {
                  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <Search className="mx-auto text-slate-300" size={30} />
                    <p className="mt-3 text-sm font-semibold text-slate-700">Pesquise um aluno para começar</p>
                    <p className="mt-1 text-xs text-slate-500">Digite pelo menos parte do nome, matrícula ou CPF.</p>
                  </div>;
                }
                if (matches.length === 0) {
                  return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Nenhum aluno encontrado para essa pesquisa.</div>;
                }
                return <div className="space-y-4">
                  <p className="text-sm text-slate-500">{matches.length} aluno(s) encontrado(s)</p>
                  {matches.map((student) => (
                    <article key={student.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900">{student.fullName}</h3>
                          <p className="mt-1 text-xs text-slate-500">Matrícula: {student.protocol} · Curso: {student.course}</p>
                        </div>
                        <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{student.status}</span>
                      </div>
                      <div className="grid gap-5 p-5 md:grid-cols-2">
                        <section className="space-y-3">
                          <h4 className="flex items-center gap-2 font-bold text-slate-800"><HeartPulse size={17} className="text-rose-600" /> Informações de saúde</h4>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Tipo sanguíneo</p>
                            <p className="mt-1 font-semibold text-slate-800">{student.health.bloodType || "Não informado"}</p>
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Alergia a medicamentos</p>
                            <p className="mt-1 font-semibold text-slate-800">{student.health.hasDrugAllergy ? "Sim" : "Não informado"}</p>
                            {student.health.hasDrugAllergy && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{student.health.drugAllergyDetails || "Detalhes não informados"}</p>}
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Medicamento de uso controlado</p>
                            <p className="mt-1 font-semibold text-slate-800">{student.health.hasControlledMedication ? "Sim" : "Não informado"}</p>
                            {student.health.hasControlledMedication && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{student.health.controlledMedicationDetails || "Detalhes não informados"}</p>}
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Outras condições de saúde</p>
                            <p className="mt-1 font-semibold text-slate-800">{student.health.hasOtherHealthCondition ? "Sim" : "Não informado"}</p>
                            {student.health.hasOtherHealthCondition && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{student.health.otherHealthConditionDetails || "Detalhes não informados"}</p>}
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Plano de saúde / hospital indicado</p>
                            <p className="mt-1 font-semibold text-slate-800">{student.health.hasHealthInsurance ? (student.health.insuranceName || "Plano informado, sem nome cadastrado") : "Não informado"}</p>
                            {student.health.indicatedHospital && <p className="mt-1 text-sm text-slate-700">Hospital: {student.health.indicatedHospital}</p>}
                          </div>
                        </section>
                        <section className="space-y-3">
                          <h4 className="flex items-center gap-2 font-bold text-slate-800"><AlertCircle size={17} className="text-amber-600" /> Contato de emergência</h4>
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="text-xs text-amber-800">Nome do contato</p>
                            <p className="mt-1 font-bold text-slate-900">{student.health.emergencyContactName || "Não informado"}</p>
                            <p className="mt-3 text-xs text-amber-800">Parentesco</p>
                            <p className="mt-1 font-semibold text-slate-800">{student.health.emergencyContactRelationship || "Não informado"}</p>
                            <p className="mt-3 text-xs text-amber-800">Telefone para emergência</p>
                            <p className="mt-1 text-lg font-bold text-slate-900">{student.health.emergencyContactPhone || "Não informado"}</p>
                            {student.health.emergencyContactPhone && <a href={`tel:${student.health.emergencyContactPhone.replace(/[^+\\d]/g, "")}`} className="mt-3 inline-flex items-center rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700">Ligar para contato</a>}
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Responsável legal</p>
                            <p className="mt-1 font-semibold text-slate-800">{student.guardian.name || "Não informado"}</p>
                            <p className="mt-1 text-sm text-slate-600">{student.guardian.phone || "Telefone não informado"}</p>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-500">Uso restrito à equipe autorizada. Confirme as informações com o responsável antes de tomar decisões; esta tela não substitui atendimento profissional de saúde.</p>
                        </section>
                      </div>
                    </article>
                  ))}
                </div>;
              })()}
            </div>
          )}

          {/* 3. SECTION: NOVA MATRÍCULA / EDIÇÃO (WIZARD) */}
          {section === "nova" && (
            <EnrollmentWizard
              key={editingStudent?.id || "new-enrollment"}
              currentUser={currentUser}
              existingStudents={students}
              initialData={editingStudent}
              onSave={handleSaveStudent}
              onCancel={() => {
                setEditingStudent(null);
                setSection("matriculas");
              }}
              onOpenPdf={handleOpenPdfForStudent}
            />
          )}

          {/* 4. SECTION: CENTRAL DE DOCUMENTAÇÃO (8 MODELOS OFICIAIS) */}
          {section === "documentos" && (
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <span className="rounded-xl bg-blue-50 p-3 text-blue-700 shadow-sm">
                  <FileText size={24} />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Central de Documentação Oficial (“Ficha Ok 2026”)
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed max-w-3xl">
                    O documento oficial Google Docs “Ficha Ok 2026” permanece 100% intacto como
                    modelo matriz. A automação preenche as 8 seções correspondentes por meio de
                    marcadores únicos.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    id: "1",
                    title: "Ficha de Matrícula",
                    desc: "Identificação completa do estudante, curso, cota, filiação e endereço.",
                  },
                  {
                    id: "2",
                    title: "Observações Gerais",
                    desc: "Histórico de anotações da secretaria, autorizações de saída e observações escolares.",
                  },
                  {
                    id: "3",
                    title: "Documentação para Matrícula",
                    desc: "Checklist com conferência de RG, CPF, Certidão, Fotos 3x4 e Ficha 18.",
                  },
                  {
                    id: "4",
                    title: "Comprovante de Matrícula",
                    desc: "Canhoto oficial com protocolo gerado, código de autenticidade e carimbo escolar.",
                  },
                  {
                    id: "5",
                    title: "Ficha de Saúde Escolar",
                    desc: "Dados clínicos confidenciais, alergias, medicações, tipo sanguíneo e contatos de emergência.",
                  },
                  {
                    id: "6",
                    title: "Instrumento de Concessão de Imagem e Som da Voz",
                    desc: "Termo assinado pelo responsável legal para projetos pedagógicos sem fins comerciais.",
                  },
                  {
                    id: "7",
                    title: "Resumo de Contato e Filiação",
                    desc: "Contatos telefônicos e endereços de trabalho da mãe, do pai e do responsável legal.",
                  },
                  {
                    id: "8",
                    title: "Termo de Compromisso Educacional",
                    desc: "Compromisso formal com o regimento escolar da ETE Maria José Vasconcelos e declaração sob as penas da lei.",
                  },
                ].map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-900">
                          {doc.id}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">{doc.title}</h4>
                      </div>
                      <p className="mt-2 text-xs text-slate-500 leading-relaxed">{doc.desc}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">
                        Modelo “Ficha Ok 2026”
                      </span>
                      <button
                        onClick={() => {
                          if (students[0]) handleOpenPdfForStudent(students[0]);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition shadow-xs"
                      >
                        <Printer size={13} /> Converter em PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Box de Preservação */}
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
                <div className="flex items-start gap-3">
                  <CircleHelp size={20} className="text-blue-900 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="font-bold text-blue-950 text-sm">
                      Garantia de Não-Alteração do Modelo Google Docs Matriz
                    </h4>
                    <p className="text-xs text-blue-900 leading-relaxed">
                      O sistema cria uma nova cópia no Google Drive a cada matrícula concluída,
                      substituindo marcadores como <code>{"{{NUMERO_MATRICULA}}"}</code> e{" "}
                      <code>{"{{NOME_ESTUDANTE}}"}</code>, assegurando que o arquivo original "Ficha
                      Ok 2026" nunca seja modificado ou sobrescrito.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. SECTION: DOCUMENTOS GERADOS */}
          {section === "documentos-gerados" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Histórico de Documentos Gerados
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Versões geradas a partir do modelo “Ficha Ok 2026”. Versões anteriores nunca são
                  excluídas.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Protocolo / Estudante</th>
                      <th className="px-4 py-3">Tipo de Documento</th>
                      <th className="px-4 py-3">Versão do Modelo</th>
                      <th className="px-4 py-3">Gerado Por</th>
                      <th className="px-4 py-3">Data e Hora</th>
                      <th className="px-4 py-3 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {generatedDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-semibold text-slate-900">
                          {doc.enrollmentId} — {doc.studentName}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{doc.documentType}</td>
                        <td className="px-4 py-3 text-slate-500 font-mono">
                          {doc.templateVersion}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{doc.generatedBy}</td>
                        <td className="px-4 py-3 text-slate-500">{doc.generatedAt}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                const s = students.find((st) => st.protocol === doc.enrollmentId);
                                if (s) handleOpenPdfForStudent(s);
                                else setNotice("A matrícula associada não está carregada; não é possível abrir a prévia deste documento.");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100"
                            >
                              <Printer size={12} /> Abrir PDF
                            </button>
                            <button
                              onClick={() => setDocumentPendingDeletion(doc)}
                              title="Excluir do histórico"
                              aria-label={`Excluir documento da matrícula ${doc.enrollmentId}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 size={12} /> Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. SECTION: CONFIGURAÇÕES ADMINISTRATIVAS */}
          {section === "configuracoes" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Configurações Administrativas do Sistema
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Parâmetros de negócio e integração que podem ser ajustados pela equipe gestora
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                      Formato do Número de Matrícula
                    </label>
                    <input
                      value={settings.protocolFormat}
                      onChange={(e) => setSettings({ ...settings, protocolFormat: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-mono font-bold"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Padrão atual: <code>MAT-2026-XXXX</code> com sequência unívoca no servidor.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                      Pasta de Destino no Google Drive (ID)
                    </label>
                    <input
                      value={settings.googleDriveFolderId}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          googleDriveFolderId: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-mono"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      ID seguro da pasta institucional onde as cópias preenchidas são salvas.
                    </p>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                      Tolerância de Prazo para Ficha 18
                    </label>
                    <select
                      value={settings.ficha18GracePeriod ? "Sim" : "Não"}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          ficha18GracePeriod: e.target.value === "Sim",
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold"
                    >
                      <option value="Sim">Sim (Permite entregar após início das aulas)</option>
                      <option value="Não">Não (Exige Ficha 18 para concluir)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                      Termo de Concessão de Imagem
                    </label>
                    <select
                      value={settings.mandatoryImageTerm ? "Obrigatorio" : "Facultativo"}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          mandatoryImageTerm: e.target.value === "Obrigatorio",
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold"
                    >
                      <option value="Obrigatorio">Obrigatório para matrícula</option>
                      <option value="Facultativo">Facultativo (Opt-in)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                    Campo 3.7.3 do Formulário Oficial (Resolução da Pendência)
                  </label>
                  <input
                    value={settings.field373Title}
                    onChange={(e) => setSettings({ ...settings, field373Title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Definido conforme homologação da secretaria escolar da ETE Maria José
                    Vasconcelos.
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setNotice("Configurações administrativas salvas com sucesso.")}
                    className="rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800 transition"
                  >
                    Salvar Alterações
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <footer className="mt-10 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>Escola Técnica Estadual Maria José Vasconcelos · Gestão de Matrículas 2026</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-emerald-700" />
              Sistema Protegido com Controle RBAC e Privacidade LGPD
            </span>
          </footer>
        </div>
      </main>

      {/* Confirmação de exclusão de documento gerado */}
      {documentPendingDeletion && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-generated-document-title">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-700">
                <Trash2 size={21} />
              </div>
              <div>
                <h2 id="delete-generated-document-title" className="text-base font-bold text-slate-900">Excluir do histórico?</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Deseja remover <strong>{documentPendingDeletion.documentType}</strong> da matrícula <strong>{documentPendingDeletion.enrollmentId} — {documentPendingDeletion.studentName}</strong>?
                </p>
                <p className="mt-2 text-xs text-amber-700">Isso remove o registro do histórico deste navegador. Não apaga um arquivo externo do Google Drive.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setDocumentPendingDeletion(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancelar</button>
              <button type="button" onClick={() => { handleDeleteGeneratedDocument(documentPendingDeletion); setDocumentPendingDeletion(null); }} className="rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-800">Sim, excluir</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmação de exclusão da matrícula */}
      {studentPendingDeletion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-enrollment-title">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-700">
                <AlertCircle size={21} />
              </div>
              <div>
                <h2 id="delete-enrollment-title" className="text-base font-bold text-slate-900">Tem certeza que deseja excluir esta matrícula?</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Você está prestes a excluir a matrícula <strong>{studentPendingDeletion.protocol}</strong> de <strong>{studentPendingDeletion.fullName}</strong>. Esta ação não poderá ser desfeita nesta tela.
                </p>
                <p className="mt-2 text-xs text-rose-700">Os documentos gerados associados também serão removidos desta lista.</p>
              </div>
            </div>
            {deletionError && <p role="alert" className="mt-4 text-sm text-destructive">{deletionError}</p>}
            <div className="mt-6 flex justify-end gap-3" aria-busy={isDeletingStudent}>
              <button type="button" disabled={isDeletingStudent} onClick={() => setStudentPendingDeletion(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
              <button type="button" disabled={isDeletingStudent} onClick={() => handleDeleteStudent(studentPendingDeletion)} className="rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-50">{isDeletingStudent ? "Excluindo…" : "Sim, excluir matrícula"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Prévia imprimível baseada no PDF oficial anexado. O conteúdo é preenchido com o cadastro selecionado. */}
      {pdfDialogOpen && (() => {
        const selectedStudent = students.find((student) => student.protocol === selectedPdfEnrollment.id) || students[0];
        if (!selectedStudent) return null;
  return (
          <div className="pdf-print-modal fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 p-4">
            <div className="mx-auto my-4 max-w-5xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Documentos da matrícula — Ficha Ok 2026</h2>
                  <p className="text-xs text-slate-500">Prévia dos documentos para conferência e impressão; revise antes de assinar ou utilizar oficialmente.</p>
                </div>
                <button type="button" onClick={() => setPdfDialogOpen(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Fechar</button>
              </div>
              <EnrollmentDocumentPreview data={toEnrollmentDocumentPreviewData(selectedStudent)} onStatePrint={() => { void openStatePdf(selectedStudent).catch(error => { const message = error instanceof Error ? error.message : "Não foi possível abrir a impressão ESTADO."; setNotice(message); window.alert(message); }); }} />
            </div>
          </div>
        );
      })()}

      {/* Admin Users Modal */}
      <AdminUsersDialog
        isOpen={usersDialogOpen}
        onClose={() => setUsersDialogOpen(false)}
        users={users}
        onUpdateUsers={(u) => {
          setUsers(u);
          setNotice("Usuários atualizados com sucesso.");
        }}
        onCreateUser={async (name, email, role) => {
          if (!authSession || currentUser.role !== "admin") throw new Error("Somente o administrador pode adicionar usuários.");
          const created = await createStaffUser(authSession, name, email, role);
          const profile: UserProfile = { id: created.id, name: created.name, email: created.email, role: created.role, active: created.active, createdAt: new Date().toISOString() };
          setUsers((previous) => [...previous.filter((user) => user.id !== profile.id), profile]);
          return profile;
        }}
        onChangeUserPassword={async (id, password) => {
          if (!authSession || currentUser.role !== "admin") throw new Error("Somente um administrador autenticado pode alterar senhas.");
          await manageStaffUser(authSession, "change-password", { userId: id, password });
        }}
        onChangeUserRole={async (id, role) => {
          if (!authSession || currentUser.role !== "admin") throw new Error("Somente um administrador autenticado pode alterar permissões.");
          await manageStaffUser(authSession, "change-role", { userId: id, role });
          setUsers((previous) => previous.map((user) => user.id === id ? { ...user, role } : user));
        }}
        onSetUserActive={async (id, active) => {
          if (!authSession || currentUser.role !== "admin") throw new Error("Somente um administrador autenticado pode ativar ou bloquear usuários.");
          await manageStaffUser(authSession, "set-active", { userId: id, active });
          setUsers((previous) => previous.map((user) => user.id === id ? { ...user, active } : user));
        }}
        currentUser={currentUser}
      />

      {/* Audit Logs Modal */}
      <AuditLogsModal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        logs={auditLogs}
      />

      {/* Document Conference Modal */}
      {conferencingStudent && (
        <DocumentConferenceModal
          isOpen={!!conferencingStudent}
          onClose={() => setConferencingStudent(null)}
          student={conferencingStudent}
          currentUser={currentUser}
          onSaveStudent={async (updated) => {
            if (!authSession) throw new Error("Entre com uma conta autorizada para salvar a conferência.");
            // Grava os status no Supabase sem depender apenas do estado local do navegador.
            const result = await saveEnrollment(authSession, updated, updated.status === "Rascunho");
            // Confirma a gravação relendo o checklist do banco, em vez de
            // reutilizar o objeto local que estava aberto no modal.
            const persistedRows = await listEnrollments(authSession);
            const saved = persistedRows.find((item) => item.id === result.id);
            if (!saved) throw new Error("A matrícula foi salva, mas não foi possível recarregar a conferência. Atualize o sistema antes de editar novamente.");
            setStudents(persistedRows);
            setConferencingStudent(saved);
            setNotice("Conferência de documentos salva e conferida novamente no banco de dados.");
          }}
        />
      )}
    </div>
  );
}
