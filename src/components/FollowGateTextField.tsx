"use client";

import { useState } from "react";
import AiAssistButton from "@/components/AiAssistButton";
import { inputClass, labelClass } from "@/components/form-ui";
import { DEFAULT_FOLLOW_GATE_TEXT } from "@/lib/automationDefaults";

/** Texto quase sempre é o mesmo, por isso fica travado (não editável) por
 * padrão — só destrava quando o valor salvo já difere do padrão, ou se a
 * pessoa pedir explicitamente pra personalizar. */
export default function FollowGateTextField({
  initialValue,
}: {
  initialValue?: string | null;
}) {
  const isCustom = Boolean(initialValue && initialValue !== DEFAULT_FOLLOW_GATE_TEXT);
  const [editing, setEditing] = useState(isCustom);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Não usar <label> aqui: com um botão E um textarea dentro, o navegador
         * mistura os dois no nome acessível do botão (vira "Texto da DM de
         * boas-vindas <texto inteiro do textarea>: Personalizar..."). */}
        <label htmlFor="follow_gate_text" className={labelClass}>
          Texto da DM de boas-vindas
        </label>
        <div className="flex items-center gap-2">
          {editing && <AiAssistButton targetId="follow_gate_text" kind="follow_gate_text" />}
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="text-sm font-normal underline-offset-4 hover:underline"
          >
            {editing ? "Usar texto padrão" : "Personalizar pra essa automação"}
          </button>
        </div>
      </div>
      <textarea
        id="follow_gate_text"
        name="follow_gate_text"
        defaultValue={initialValue || DEFAULT_FOLLOW_GATE_TEXT}
        disabled={!editing}
        rows={3}
        className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
      />
    </div>
  );
}
