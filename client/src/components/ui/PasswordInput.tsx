import React, { useState, forwardRef } from 'react';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import { Input, InputProps } from './Input';

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'rightIcon'> {
  showRequirements?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ showRequirements = false, value, onChange, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const passwordStr = typeof value === 'string' ? value : '';

    const hasMinLength = passwordStr.length >= 8;
    const hasUppercase = /[A-Z]/.test(passwordStr);
    const hasNumber = /[0-9]/.test(passwordStr);

    const score = [hasMinLength, hasUppercase, hasNumber].filter(Boolean).length;

    const strengthColor =
      score === 0
        ? 'bg-espresso-200'
        : score === 1
        ? 'bg-red-500'
        : score === 2
        ? 'bg-amber-500'
        : 'bg-emerald-500';

    return (
      <div className="w-full space-y-2">
        <Input
          ref={ref}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-espresso-400 hover:text-espresso-700 focus:outline-none"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...props}
        />

        {showRequirements && passwordStr.length > 0 && (
          <div className="space-y-2 pt-1">
            {/* Strength meter bar */}
            <div className="h-1.5 w-full bg-espresso-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${strengthColor}`}
                style={{ width: `${(score / 3) * 100}%` }}
              />
            </div>

            {/* Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs">
              <div className="flex items-center gap-1 text-espresso-600">
                {hasMinLength ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <X className="w-3.5 h-3.5 text-espresso-400 shrink-0" />
                )}
                <span>8+ characters</span>
              </div>
              <div className="flex items-center gap-1 text-espresso-600">
                {hasUppercase ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <X className="w-3.5 h-3.5 text-espresso-400 shrink-0" />
                )}
                <span>One uppercase</span>
              </div>
              <div className="flex items-center gap-1 text-espresso-600">
                {hasNumber ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <X className="w-3.5 h-3.5 text-espresso-400 shrink-0" />
                )}
                <span>One number</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';
