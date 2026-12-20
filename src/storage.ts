import { request } from './api';
import { pruneOldDoneItems } from './taskLogic';
import { AppData } from './types';

const EMPTY: AppData = { tasks: [], completions: [] };

function normalize(data: Partial<AppData> | null | undefined): AppData {
  return pruneOldDoneItems({
    tasks: Array.isArray(data?.tasks) ? data.tasks : [],
    completions: Array.isArray(data?.completions) ? data.completions : [],
  });
}

export async function loadAppData(): Promise<AppData> {
  const data = await request<AppData>('/data');
  return normalize(data);
}

export async function saveAppData(data: AppData): Promise<AppData> {
  const saved = await request<AppData>('/data', {
    method: 'PUT',
    body: JSON.stringify(pruneOldDoneItems(data)),
  });
  return normalize(saved);
}

export async function cleanupAppData(): Promise<{ data: AppData; removed: number }> {
  const result = await request<{ data: AppData; removed: number }>('/cleanup', {
    method: 'POST',
  });
  return {
    data: normalize(result.data),
    removed: result.removed || 0,
  };
}

export { EMPTY };
