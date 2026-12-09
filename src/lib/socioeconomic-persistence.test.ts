import {describe,it,expect,vi,afterEach} from 'vitest';
import {saveEnrollment,listEnrollments,type SupabaseSession} from './supabase';
import {initialStudents} from './mock-data';
const session:SupabaseSession={access_token:'test-token',refresh_token:'refresh',user:{id:'test-user'}};
const base=initialStudents[0];
if(!base)throw new Error('Missing test student');
const id='00000000-0000-4000-8000-000000000001';
afterEach(()=>{vi.unstubAllGlobals();localStorage.clear();});
describe('private socioeconomic persistence (mocked network)',()=>{
 it('saves an incomplete draft atomically with authenticated RPC and preserves original input',async()=>{
  const student={...base,id:'new',socioeconomic:{working:1}};const before=structuredClone(student);
  const mock=vi.fn()
   .mockResolvedValueOnce(new Response(JSON.stringify([{id:'course',name:student.course}])))
   .mockResolvedValueOnce(new Response(JSON.stringify({id,protocol:'MAT',status:'rascunho'})))
   .mockResolvedValueOnce(new Response(null,{status:204}));
  vi.stubGlobal('fetch',mock);await saveEnrollment(session,student,true);
  const call=mock.mock.calls[1];expect(call?.[0]).toContain('/rpc/save_enrollment_with_socioeconomic');const options=call?.[1] as RequestInit;
  const body=JSON.parse(String(options.body));expect(body.p_student.socioeconomic).toEqual({working:1});expect(body.p_complete).toBe(false);expect(body.p_enrollment_id).toBeNull();expect(options.headers).toMatchObject({Authorization:'Bearer test-token'});
  const detailsCall=mock.mock.calls[2];expect(detailsCall?.[0]).toContain('/rpc/save_student_identity_details');
  expect(JSON.parse(String((detailsCall?.[1] as RequestInit).body))).toMatchObject({p_enrollment_id:id,p_nationality:'Brasileira',p_country:'Brasil',p_schooling_elsewhere:null});
  expect(student).toEqual(before);
 });
 it('edits an existing draft with its enrollment ID',async()=>{const mock=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify([{id:'course'}]))).mockResolvedValueOnce(new Response(JSON.stringify({id,status:'rascunho'}))).mockResolvedValueOnce(new Response(null,{status:204}));vi.stubGlobal('fetch',mock);await saveEnrollment(session,{...base,id,socioeconomic:{working:0}},true);const options=mock.mock.calls[1]?.[1] as RequestInit;expect(JSON.parse(String(options.body)).p_enrollment_id).toBe(id);expect(mock.mock.calls[2]?.[0]).toContain('/rpc/save_student_identity_details');});
 it('rejects incomplete completion before making any write',async()=>{const mock=vi.fn();vi.stubGlobal('fetch',mock);await expect(saveEnrollment(session,{...base,socioeconomic:{}},false)).rejects.toThrow('15 questões');expect(mock).not.toHaveBeenCalled();});
 it('propagates failed save without reporting success',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(new Response(JSON.stringify([{id:'course'}]))).mockResolvedValueOnce(new Response(JSON.stringify({message:'Falha simulada'}),{status:400})));await expect(saveEnrollment(session,{...base,socioeconomic:{}},true)).rejects.toThrow('Falha simulada');});
 it('reloads saved answers and accepts legacy records without rows',async()=>{
  let saved={working:1};vi.stubGlobal('fetch',vi.fn(async(input:string)=>{
   const value=input.includes('/profiles?')?[{id:'test-user',full_name:'Equipe',email:'test@example.com',role:'admin',active:true}]:input.includes('/enrollments?')?[{id,protocol:'MAT',students:{full_name:'Ana'},courses:{name:'Administração'}},{id:'legacy',protocol:'OLD',students:{full_name:'Bia'},courses:{name:'Administração'}}]:input.includes('/enrollment_socioeconomic?')?[{enrollment_id:id,answers:saved}]:[];
   return new Response(JSON.stringify(value));
  }));
  expect((await listEnrollments(session))[0]?.socioeconomic).toEqual({working:1});saved={working:0};const reloaded=await listEnrollments(session);expect(reloaded[0]?.socioeconomic).toEqual({working:0});expect(reloaded[1]?.socioeconomic).toEqual({});
 });
});
