export type Exercise = { id: string; name: string; sets: number; minReps: number; maxReps: number };
export type Workout = { id: string; name: string; exercises: Exercise[] };
export type LoggedSet = { id: string; weight: number | null; reps: number | null; completed: boolean };
export type SessionExercise = Exercise & { loggedSets: LoggedSet[]; skippedReason?: string };
export type Session = { id: string; workoutId: string; workoutName: string; startedAt: string; completedAt: string; completionOrder: number; warmupDone: boolean; warmupMinutes: number; exercises: SessionExercise[]; notes: string };
export type ActiveSession = { id: string; workoutId: string; workoutName: string; startedAt: string; warmupDone: boolean; warmupMinutes: number; exercises: SessionExercise[]; notes: string };
export type AppData = { version: 1; programme: Workout[]; sessions: Session[]; activeSession: ActiveSession | null; settings: { suggestedDays: number[]; restSeconds: number }; skippedDays: { date: string; note: string }[] };

export const createId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const ex = (id: string, name: string, sets: number, minReps: number, maxReps: number): Exercise => ({ id, name, sets, minReps, maxReps });
export const seedData = (): AppData => ({
  version: 1,
  programme: [
    { id: 'workout-a', name: 'Workout A', exercises: [ex('chest-press','Machine chest press',3,8,12),ex('lat-pulldown','Lat pulldown',3,8,12),ex('leg-press','Leg press',3,10,15),ex('shoulder-press','Machine shoulder press',2,8,12),ex('seated-leg-curl','Seated leg curl',2,10,15),ex('triceps-pushdown','Triceps pushdown',2,10,15)] },
    { id: 'workout-b', name: 'Workout B', exercises: [ex('seated-row','Seated row machine',3,8,12),ex('leg-press','Leg press',3,10,15),ex('chest-fly','Chest fly machine',2,10,15),ex('leg-curl','Leg curl machine',3,10,15),ex('biceps-curl','Biceps curl machine or cable',2,10,15),ex('calf-raises','Calf raises',2,12,20)] }
  ], sessions: [], activeSession: null, settings: { suggestedDays: [1,3,5], restSeconds: 105 }, skippedDays: []
});

export function nextWorkout(data: AppData): Workout | null {
  if (!data.programme.length) return null;
  const completed = [...data.sessions].sort((a,b)=>a.completionOrder-b.completionOrder);
  if (!completed.length) return data.programme.find(w=>w.id==='workout-a') ?? data.programme[0];
  const index = data.programme.findIndex(w=>w.id===completed[completed.length-1].workoutId);
  return data.programme[(index < 0 ? completed.length : index + 1) % data.programme.length] ?? null;
}
export function latestExerciseSession(data: AppData, exerciseId: string): SessionExercise | undefined {
  for (const session of [...data.sessions].sort((a,b)=>b.completionOrder-a.completionOrder)) {
    const found = session.exercises.find(e=>e.id===exerciseId && e.loggedSets.some(s=>s.completed));
    if (found) return found;
  }
}
export function progressionReady(data: AppData, exerciseId: string): boolean {
  const previous=latestExerciseSession(data,exerciseId);
  if(!previous)return false;
  const completed=previous.loggedSets.filter(set=>set.completed);
  return completed.length>=previous.sets && completed.slice(0,previous.sets).every(set=>set.reps!==null && set.reps>=previous.maxReps);
}
export function startSession(data: AppData, now = new Date()): AppData {
  if (data.activeSession) return data;
  const workout = nextWorkout(data); if (!workout) return data;
  const exercises = workout.exercises.map(e => {
    const previous = latestExerciseSession(data,e.id);
    return { ...e, loggedSets: Array.from({length:e.sets},(_,i)=>({id:createId(),weight:previous?.loggedSets[i]?.weight ?? null,reps:null,completed:false})) };
  });
  return { ...data, activeSession: { id:createId(), workoutId:workout.id, workoutName:workout.name, startedAt:now.toISOString(), warmupDone:false, warmupMinutes:3, exercises, notes:'' } };
}
export function completeSession(data: AppData, now = new Date()): AppData {
  const active=data.activeSession; if (!active || data.sessions.some(s=>s.id===active.id)) return data;
  const session: Session = {...active, completedAt:now.toISOString(), completionOrder:Math.max(0,...data.sessions.map(s=>s.completionOrder))+1};
  return {...data,sessions:[...data.sessions,session],activeSession:null};
}
export function totalVolume(sessions: Session[], exerciseId: string) {
  return sessions.reduce((total,session)=>total+session.exercises.filter(e=>e.id===exerciseId).flatMap(e=>e.loggedSets).reduce((sum,set)=>sum+(set.completed && set.weight !== null && set.reps !== null ? set.weight*set.reps : 0),0),0);
}
export function validateData(input: unknown): input is AppData {
  if (!input || typeof input !== 'object') return false;
  const d=input as Partial<AppData>;
  if(d.version!==1 || !Array.isArray(d.programme) || !Array.isArray(d.sessions) || !Array.isArray(d.skippedDays) || !d.settings || !Array.isArray(d.settings.suggestedDays) || !Number.isFinite(d.settings.restSeconds) || d.settings.restSeconds<1 || !d.settings.suggestedDays.every(day=>Number.isInteger(day)&&day>=0&&day<=6)) return false;
  if(d.activeSession!==null && d.activeSession!==undefined && (!validSessionBase(d.activeSession) || typeof d.activeSession.id!=='string')) return false;
  return d.programme.every(w=>!!w && typeof w==='object' && typeof w.id==='string' && typeof w.name==='string' && Array.isArray(w.exercises) && w.exercises.every(validExercise))
    && d.sessions.every(s=>!!s && typeof s==='object' && validSessionBase(s) && typeof s.id==='string' && typeof s.workoutId==='string' && typeof s.workoutName==='string' && Number.isFinite(Date.parse(s.startedAt)) && Number.isFinite(Date.parse(s.completedAt)) && Number.isFinite(s.completionOrder))
    && d.skippedDays.every(day=>!!day && typeof day==='object' && typeof day.date==='string' && Number.isFinite(Date.parse(day.date)) && typeof day.note==='string');
}
function validExercise(e: Exercise | SessionExercise): boolean {
  if(!e || typeof e!=='object') return false;
  const loggedSets=(e as SessionExercise).loggedSets;
  return typeof e.id==='string' && typeof e.name==='string' && Number.isInteger(e.sets) && e.sets>0 && Number.isInteger(e.minReps) && e.minReps>0 && Number.isInteger(e.maxReps) && e.maxReps>=e.minReps && (loggedSets===undefined || (Array.isArray(loggedSets) && loggedSets.every(set=>typeof set.id==='string' && typeof set.completed==='boolean' && (set.weight===null || (Number.isFinite(set.weight)&&set.weight>=0)) && (set.reps===null || (Number.isInteger(set.reps)&&set.reps>0)) && (!set.completed || (set.weight!==null && set.reps!==null)))));
}
function validSessionBase(s: ActiveSession | Session): boolean {
  if(!s || typeof s!=='object') return false;
  return typeof s==='object' && typeof s.startedAt==='string' && Number.isFinite(Date.parse(s.startedAt)) && typeof s.workoutName==='string' && typeof s.warmupDone==='boolean' && Number.isFinite(s.warmupMinutes) && s.warmupMinutes>=0 && typeof s.notes==='string' && Array.isArray(s.exercises) && s.exercises.every(e=>Array.isArray(e.loggedSets)&&validExercise(e));
}
