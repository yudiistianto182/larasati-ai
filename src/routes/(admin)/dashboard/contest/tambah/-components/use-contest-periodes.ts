import { useEffect, useState } from "react";
import { z } from "zod";
import { periodeService } from "@/services/api";

const periodList = z.array(
  z.object({
    periode_id: z.coerce.number().int().positive(),
    periode_name: z.string().trim().nullish(),
  }),
);

export function useContestPeriodes() {
  const [options, setOptions] = useState<Array<{ periode_id: number; periode_name: string }>>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    periodeService
      .getAll()
      .then((result) => {
        if (!active) return;
        const data = z.union([periodList, z.object({ data: periodList })]).parse(result.data);
        const rows = Array.isArray(data) ? data : data.data;
        setOptions(
          rows.map((item) => ({
            periode_id: item.periode_id,
            periode_name: item.periode_name || `Periode ${item.periode_id}`,
          })),
        );
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setStatus("loading");
    setAttempt((current) => current + 1);
  }

  return { options, status, retry };
}

export type ContestPeriodes = ReturnType<typeof useContestPeriodes>;
