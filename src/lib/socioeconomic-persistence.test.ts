import { afterEach, describe, expect, it, vi } from "vitest";
import { saveEnrollment, listEnrollments, type SupabaseSession } from "./supabase";
import { initialStudents } from "./mock-data";
import { socioeconomicFields } from "./socioeconomic";

const server = vi.hoisted(() => ({ save: vi.fn() }));
vi.mock("./socioeconomic.functions", () => ({ saveEnrollmentWithSocioeconomic: server.save }));
const id = "00000000-0000-4000-8000-000000000001";
const session: SupabaseSession = { access_token: "test-token", refresh_token: "test-refresh", user: { id } };
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); window.localStorage.clear(); });

describe("persistência socioeconômica com serviços simulados", () => {
  it("salva, reabre, edita e recarrega respostas vinculadas à mesma matrícula", async () => {
    const initial = initialStudents[0];
    if (!initial) throw new Error("Fixture ausente");
    let persisted = { working: 1 };
    server.save.mockImplementation(async ({ data }) => {
      persisted = data.p_student.socioeconomic;
      return { id, protocol: "MAT-2026-000001", status: "rascunho", academic_year: 2026 };
    });
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      const body = url.includes("/profiles?") ? [{ id, full_name: "Operador de teste", email: "teste@example.com", role: "operador", active: true }]
        : url.includes("/courses?") ? [{ id, name: initial.course }]
        : url.includes("/enrollments?") ? [{ id, protocol: "MAT-2026-000001", academic_year: 2026, created_by: id, status: "rascunho", students: { full_name: "Estudante de teste" }, courses: { name: initial.course } }]
        : url.includes("/enrollment_socioeconomic?") ? [{ enrollment_id: id, answers: persisted }]
        : [];
      return new Response(JSON.stringify(body));
    }));
    window.localStorage.setItem("matricula2026.supabase.session", JSON.stringify(session));
    await saveEnrollment(session, { ...initial, id, socioeconomic: { working: 1 } }, true);
    expect(server.save).toHaveBeenCalledWith({ data: expect.objectContaining({ p_enrollment_id: id, p_complete: false, p_student: expect.objectContaining({ socioeconomic: { working: 1 } }) }) });
    expect(server.save.mock.calls[0]?.[0].data.p_student).not.toHaveProperty("health");
    const [reopened] = await listEnrollments(session);
    expect(reopened?.socioeconomic).toEqual({ working: 1 });
    if (!reopened) throw new Error("Matrícula ausente");
    await saveEnrollment(session, { ...reopened, socioeconomic: { working: 0 } }, true);
    expect((await listEnrollments(session))[0]?.socioeconomic).toEqual({ working: 0 });
    expect(window.localStorage.getItem("matricula2026.supabase.session")).toBe(JSON.stringify(session));
  });
  it("não envia solicitação de conclusão com questionário incompleto", async () => {
    const initial = initialStudents[0];
    if (!initial) throw new Error("Fixture ausente");
    await expect(saveEnrollment(session, { ...initial, socioeconomic: {} }, false)).rejects.toThrow("15 questões");
    expect(server.save).not.toHaveBeenCalled();
  });
  it("propaga falha de salvamento sem confirmar sucesso", async () => {
    const initial = initialStudents[0];
    if (!initial) throw new Error("Fixture ausente");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify([{ id, name: initial.course }]))));
    server.save.mockRejectedValue(new Error("Falha de teste"));
    const answers = Object.fromEntries(socioeconomicFields.map(f => [f.key, 0]));
    await expect(saveEnrollment(session, { ...initial, id, socioeconomic: answers }, false)).rejects.toThrow("Falha de teste");
  });
});