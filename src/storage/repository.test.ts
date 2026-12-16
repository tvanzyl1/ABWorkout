import { beforeEach, describe, expect, it } from 'vitest';
import { seedData } from '../domain/model';
import { exportData, importData, loadData, saveData, storageKey } from './repository';

describe('local repository',()=>{
 beforeEach(()=>localStorage.clear());
 it('seeds on first run and persists on reload',()=>{const first=loadData();expect(first.error).toBeNull();expect(first.data.programme).toHaveLength(2);const d=seedData();d.settings.restSeconds=90;expect(saveData(d)).toBeNull();expect(loadData().data.settings.restSeconds).toBe(90);});
 it('preserves corrupt stored data for recovery and reports a visible error',()=>{localStorage.setItem(storageKey,'not json');const loaded=loadData();expect(loaded.error).toMatch(/invalid/i);expect(localStorage.getItem(`${storageKey}-recovery`)).toBe('not json');expect(localStorage.getItem(storageKey)).toBe('not json');});
 it('round trips a backup and leaves malformed imports rejected',()=>{const data=seedData();data.skippedDays.push({date:'2026-12-17',note:'busy'});const result=importData(exportData(data));expect(result.error).toBeUndefined();expect(result.data).toEqual(data);expect(importData('{oops').error).toMatch(/valid JSON/i);expect(importData('{"version":99}').error).toMatch(/not valid/i);});
 it('reports storage quota or privacy failures',()=>{const broken={getItem(){throw new Error('blocked')},setItem(){throw new Error('full')}} as unknown as Storage;expect(loadData(broken).error).toMatch(/unavailable/i);expect(saveData(seedData(),broken)).toMatch(/Could not save/i);});
});
