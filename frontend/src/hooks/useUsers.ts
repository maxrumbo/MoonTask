"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchUsers } from "@/services/user-service";
import type { User } from "@/types";

export function useUsers(enabled: boolean) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch {
      // Errors surfaced at dashboard level
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { users, loading, reload };
}
