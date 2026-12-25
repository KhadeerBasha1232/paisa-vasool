import { useId } from "react"

import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import type { OwnRole } from "@/types/game"

export interface RolePickerProps {
  role: OwnRole
  onChange: (role: OwnRole) => void
}

const roles: Record<OwnRole, TextKey> = {
  landlord: "roleLandlord",
  shopkeeper: "roleShopkeeper",
  boss: "roleBoss",
  company: "roleCompany",
  friend: "roleFriend",
}

/** Who the player is talking to. */
export function RolePicker({ role, onChange }: RolePickerProps) {
  const { t } = useLanguage()
  const group = useId()
  return (
    <fieldset>
      <legend className="text-sm font-medium">{t("ownWho")}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {(Object.keys(roles) as OwnRole[]).map((name) => (
          <label
            key={name}
            className={cn(
              "cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              role === name
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:bg-secondary"
            )}
          >
            <input
              type="radio"
              name={group}
              value={name}
              checked={role === name}
              onChange={() => onChange(name)}
              className="sr-only"
            />
            {t(roles[name])}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
