"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus,
} from "@/services/task-service";
import type { Task, TaskFiltersState, TaskPayload, TaskStatus } from "@/types";

export function useTasks(enabled: boolean, filters: TaskFiltersState) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  const reload = useCallback(async () => {
    if (!enabled) return;
    const reqId = ++requestIdRef.current;
    setError(null);
    try {
      const data = await fetchTasks({
        status: filters.status,
        assigneeId: filters.assigneeId,
        search: debouncedSearch,
      });
      if (reqId === requestIdRef.current) {
        setTasks(data);
      }
    } catch (err) {
      if (reqId === requestIdRef.current) {
        setError(err instanceof Error ? err.message : "Failed to fetch tasks");
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [enabled, filters.status, filters.assigneeId, debouncedSearch]);

  useEffect(() => {
    reload();
  }, [reload]);

  const addTask = useCallback(
    async (payload: TaskPayload) => {
      const created = await createTask(payload);
      await reload();
      return created;
    },
    [reload],
  );

  const editTask = useCallback(
    async (id: number, payload: TaskPayload) => {
      const updated = await updateTask(id, payload);
      await reload();
      return updated;
    },
    [reload],
  );

  const changeStatus = useCallback(
    async (id: number, status: TaskStatus) => {
      const previous = tasks;
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      try {
        const updated = await updateTaskStatus(id, status);
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      } catch (err) {
        setTasks(previous);
        throw err;
      }
    },
    [tasks],
  );

  const removeTask = useCallback(
    async (id: number) => {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    },
    [],
  );

  return {
    tasks,
    loading,
    error,
    reload,
    addTask,
    editTask,
    changeStatus,
    removeTask,
  };
}
