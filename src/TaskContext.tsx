import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { todayISO } from './dates';
import { cleanupAppData, loadAppData, saveAppData } from './storage';
import { completionKey, createId } from './taskLogic';
import { AppData, Completion, Task } from './types';

type TaskContextValue = {
  ready: boolean;
  error: string | null;
  tasks: Task[];
  completions: Completion[];
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  reload: () => void;
  addTask: (input: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  toggleOccurrence: (taskId: string, date: string) => void;
  cleanupNow: () => Promise<number>;
};

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AppData>({ tasks: [], completions: [] });
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    loadAppData()
      .then((loaded) => {
        if (!mounted) {
          return;
        }
        setData(loaded);
        setReady(true);
      })
      .catch(() => {
        if (!mounted) {
          return;
        }
        setError('Could not reach MongoDB. Start the Sunny API and check MONGODB_URI.');
        setReady(true);
      });

    return () => {
      mounted = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!ready || error) {
      return;
    }
    saveAppData(data).catch(() => {
      setError('Could not save tasks to MongoDB.');
    });
  }, [data, error, ready]);

  const value = useMemo<TaskContextValue>(
    () => ({
      ready,
      error,
      tasks: data.tasks,
      completions: data.completions,
      selectedDate,
      setSelectedDate,
      reload: () => {
        setReady(false);
        setError(null);
        setReloadKey((current) => current + 1);
      },
      addTask: (input) => {
        const task: Task = {
          ...input,
          id: createId(),
          createdAt: new Date().toISOString(),
        };
        setData((current) => ({ ...current, tasks: [task, ...current.tasks] }));
      },
      updateTask: (task) => {
        setData((current) => ({
          ...current,
          tasks: current.tasks.map((item) => (item.id === task.id ? task : item)),
        }));
      },
      deleteTask: (taskId) => {
        setData((current) => ({
          tasks: current.tasks.filter((item) => item.id !== taskId),
          completions: current.completions.filter((item) => item.taskId !== taskId),
        }));
      },
      toggleOccurrence: (taskId, date) => {
        setData((current) => {
          const exists = current.completions.some(
            (item) => completionKey(item.taskId, item.date) === completionKey(taskId, date),
          );
          if (exists) {
            Haptics.selectionAsync();
            return {
              ...current,
              completions: current.completions.filter(
                (item) => completionKey(item.taskId, item.date) !== completionKey(taskId, date),
              ),
            };
          }
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return {
            ...current,
            completions: [
              ...current.completions,
              { taskId, date, completedAt: new Date().toISOString() },
            ],
          };
        });
      },
      cleanupNow: async () => {
        const result = await cleanupAppData();
        setData(result.data);
        setError(null);
        return result.removed;
      },
    }),
    [data, error, ready, selectedDate],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const value = useContext(TaskContext);
  if (!value) {
    throw new Error('useTasks must be used inside TaskProvider');
  }
  return value;
}
