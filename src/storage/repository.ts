import { seedData, validateData, type AppData } from '../domain/model';

const KEY='ab-workout-data-v1';
export function loadData(storage: Storage = localStorage): { data: AppData; error: string | null } {
  let raw: string | null;
  try {
    raw=storage.getItem(KEY);
  } catch { return {data:seedData(),error:'Browser storage is unavailable. Changes may not be saved.'}; }
  if(!raw) { const data=seedData(); try { storage.setItem(KEY,JSON.stringify(data)); return {data,error:null}; } catch { return {data,error:'Browser storage is unavailable. Changes may not be saved.'}; } }
  let parsed: unknown;
  try { parsed=JSON.parse(raw); } catch { try { storage.setItem(`${KEY}-recovery`,raw); } catch { /* Keep the source value even if recovery storage is full. */ } return {data:seedData(),error:'Saved data is invalid. A copy was preserved for recovery; changes are not being saved.'}; }
  if(!validateData(parsed)) { try { storage.setItem(`${KEY}-recovery`,raw); } catch { /* Keep the source value even if recovery storage is full. */ } return {data:seedData(),error:'Saved data is invalid. A copy was preserved for recovery; changes are not being saved.'}; }
  return {data:parsed,error:null};
}
export function saveData(data: AppData, storage: Storage = localStorage): string | null {
  if(!validateData(data)) return 'Some values are invalid and were not saved. Check that weights are non-negative and completed sets have positive whole-number reps.';
  try { storage.setItem(KEY,JSON.stringify(data)); return null; } catch { return 'Could not save to browser storage. Free up space or check browser privacy settings.'; }
}
export function exportData(data: AppData) { return JSON.stringify(data,null,2); }
export function importData(text: string): { data?: AppData; error?: string } {
  try { const data: unknown=JSON.parse(text); return validateData(data)?{data}:{error:'This backup is not valid AB Workout data. Your current data was kept.'}; }
  catch { return {error:'The file is not valid JSON. Your current data was kept.'}; }
}
export const storageKey=KEY;
