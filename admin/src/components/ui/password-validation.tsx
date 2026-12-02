/**
 * Password Validation Component with Real-time Feedback
 */

import * as React from "react"
import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface PasswordValidationProps {
  password: string
  onValidationChange?: (isValid: boolean) => void
}

interface ValidationRule {
  label: string
  test: (password: string) => boolean
  met?: boolean
}

export function PasswordValidation({ password, onValidationChange }: PasswordValidationProps) {
  const rules: ValidationRule[] = [
    {
      label: "At least 8 characters",
      test: (pwd) => pwd.length >= 8,
    },
    {
      label: "Contains uppercase letter (A-Z)",
      test: (pwd) => /[A-Z]/.test(pwd),
    },
    {
      label: "Contains lowercase letter (a-z)",
      test: (pwd) => /[a-z]/.test(pwd),
    },
    {
      label: "Contains number (0-9)",
      test: (pwd) => /[0-9]/.test(pwd),
    },
    {
      label: "Contains special character (!@#$%^&*)",
      test: (pwd) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd),
    },
  ]

  const validatedRules = rules.map((rule) => ({
    ...rule,
    met: rule.test(password),
  }))

  const allRulesMet = validatedRules.every((rule) => rule.met)

  React.useEffect(() => {
    onValidationChange?.(allRulesMet && password.length > 0)
  }, [allRulesMet, password, onValidationChange])

  // Don't show validation until user starts typing
  if (password.length === 0) {
    return null
  }

  return (
    <div className="mt-3 space-y-2 p-3 rounded-lg bg-gray-800/30 border border-gray-700">
      <p className="text-xs font-semibold text-gray-300 mb-2">
        Password Requirements:
      </p>
      {validatedRules.map((rule, index) => (
        <div
          key={index}
          className={cn(
            "flex items-center gap-2 text-xs transition-colors",
            rule.met ? "text-green-400" : "text-gray-400"
          )}
        >
          {rule.met ? (
            <Check className="h-3.5 w-3.5 flex-shrink-0" />
          ) : (
            <X className="h-3.5 w-3.5 flex-shrink-0" />
          )}
          <span>{rule.label}</span>
        </div>
      ))}
      {allRulesMet && (
        <div className="flex items-center gap-2 text-xs text-green-400 font-semibold mt-3 pt-2 border-t border-gray-700">
          <Check className="h-4 w-4" />
          <span>Password meets all requirements!</span>
        </div>
      )}
    </div>
  )
}

export function validatePassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  )
}

