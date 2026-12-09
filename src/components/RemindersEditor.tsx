"use client";

import { useState } from "react";
import AiAssistButton from "@/components/AiAssistButton";

export interface ReminderDraft {
  key: string;
  text: string;
  delayDays: number;
  delayHours: number;
  delayMinutes: number;
  linkButtonLabel: string;
  linkUrl: string;
}

const inputClass =
  "rounded-[24px] bg-field px-5 py-3 text-base font-light outline-none transition-colors placeholder:text-foreground/40 focus-visible:outline-2 focus-visible:outline-brand";
const labelClass = "text-xs font-normal text-foreground/50";

function makeKey() {
  return Math.random().toString(36).slice(2);
}

export default function RemindersEditor({ initial }: { initial: ReminderDraft[] }) {
  const [reminders, setReminders] = useState<ReminderDraft[]>(initial);

  function addReminder() {
    setReminders((prev) => [
      ...prev,
      { key: makeKey(), text: "", delayDays: 0, delayHours: 1, delayMinutes: 0, linkButtonLabel: "", linkUrl: "" },
    ]);
  }

  function removeReminder(key: string) {
    setReminders((prev) => prev.filter((r) => r.key !== key));
  }

  function updateReminder(key: string, patch: Partial<ReminderDraft>) {
    setReminders((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Um campo só (JSON) em vez de vários campos nomeados paralelos — evita
       * desalinhar texto/prazo/checkbox quando um lembrete no meio é removido
       * ou um checkbox fica desmarcado. */}
      <input type="hidden" name="reminders_json" value={JSON.stringify(reminders)} />

      {reminders.length === 0 && (
        <p className="text-xs text-foreground/50">Nenhum lembrete configurado.</p>
      )}

      {reminders.map((r, i) => {
        const targetId = `reminder_text_${r.key}`;
        return (
          <div key={r.key} className="flex flex-col gap-2 rounded-[24px] border border-border p-4">
            <div className="flex items-center justify-between">
              <span className={labelClass}>Lembrete {i + 1}</span>
              <button
                type="button"
                onClick={() => removeReminder(r.key)}
                className="text-xs font-medium text-foreground/40 transition-colors hover:text-brand"
              >
                Remover
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-foreground/60">Texto</span>
              <AiAssistButton targetId={targetId} kind="reminder_text" />
            </div>
            <textarea
              id={targetId}
              defaultValue={r.text}
              onChange={(e) => updateReminder(r.key, { text: e.target.value })}
              rows={2}
              className={inputClass}
            />

            <div className="flex flex-col gap-1">
              <span className="text-xs text-foreground/60">Botão de link (opcional)</span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  placeholder="Rótulo do botão"
                  value={r.linkButtonLabel}
                  onChange={(e) => updateReminder(r.key, { linkButtonLabel: e.target.value })}
                  className={inputClass}
                />
                <input
                  placeholder="https://..."
                  type="url"
                  value={r.linkUrl}
                  onChange={(e) => updateReminder(r.key, { linkUrl: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <span className="text-xs text-foreground/60">
                Enviar após {i === 0 ? "(do link)" : "(do lembrete anterior)"}
              </span>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-foreground/50">dias</span>
                <input
                  type="number"
                  min={0}
                  value={r.delayDays}
                  onChange={(e) => updateReminder(r.key, { delayDays: Number(e.target.value) || 0 })}
                  className={`w-16 ${inputClass}`}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-foreground/50">horas</span>
                <input
                  type="number"
                  min={0}
                  value={r.delayHours}
                  onChange={(e) => updateReminder(r.key, { delayHours: Number(e.target.value) || 0 })}
                  className={`w-16 ${inputClass}`}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-foreground/50">minutos</span>
                <input
                  type="number"
                  min={0}
                  value={r.delayMinutes}
                  onChange={(e) => updateReminder(r.key, { delayMinutes: Number(e.target.value) || 0 })}
                  className={`w-16 ${inputClass}`}
                />
              </label>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={addReminder}
        className="inline-flex h-10 self-start items-center rounded-full bg-field px-5 text-sm font-normal transition-colors hover:bg-border"
      >
        + Adicionar lembrete
      </button>
    </div>
  );
}
