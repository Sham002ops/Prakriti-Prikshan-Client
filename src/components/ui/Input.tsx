import React from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  rightAdornment?: React.ReactNode;
}

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, id, error, helperText, rightAdornment, className = '', ...props }, ref) => {
    const fieldId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return (
      <div className="space-y-1.5">
        <label htmlFor={fieldId} className="block text-[13px] font-medium text-[#202E35]">
          {label}
          {props.required && (
            <span aria-hidden="true" className="text-[#EF6464] ml-0.5">
              *
            </span>
          )}
        </label>
        <div className="relative">
          <input
            id={fieldId}
            ref={ref}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${fieldId}-error` : helperText ? `${fieldId}-help` : undefined}
            className={`w-full rounded-[12px] border bg-white/92 px-3.5 py-2.5 text-sm text-[#202E35] placeholder-[#7C8E99] transition-colors focus:outline-none focus:ring-2 ${
              error
                ? 'border-[#EF6464] focus:ring-[#EF6464]/20'
                : 'border-[#202E35]/15 focus:border-[#28654D] focus:ring-[#28654D]/15'
            } ${rightAdornment ? 'pr-14' : ''} ${className}`}
            {...props}
          />
          {rightAdornment && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">{rightAdornment}</div>
          )}
        </div>
        {error && (
          <p id={`${fieldId}-error`} className="text-xs text-[#B53434]">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={`${fieldId}-help`} className="text-xs text-[#627580]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
InputField.displayName = 'InputField';

export const FormField = InputField;

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export const TextareaField = React.forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  ({ label, id, error, helperText, className = '', ...props }, ref) => {
    const fieldId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return (
      <div className="space-y-1.5">
        <label htmlFor={fieldId} className="block text-[13px] font-medium text-[#202E35]">
          {label}
          {props.required && (
            <span aria-hidden="true" className="text-[#EF6464] ml-0.5">
              *
            </span>
          )}
        </label>
        <textarea
          id={fieldId}
          ref={ref}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-[12px] border bg-white/92 px-3.5 py-2.5 text-sm text-[#202E35] placeholder-[#7C8E99] transition-colors focus:outline-none focus:ring-2 ${
            error
              ? 'border-[#EF6464] focus:ring-[#EF6464]/20'
              : 'border-[#202E35]/15 focus:border-[#28654D] focus:ring-[#28654D]/15'
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-[#B53434]">{error}</p>}
        {!error && helperText && <p className="text-xs text-[#627580]">{helperText}</p>}
      </div>
    );
  }
);
TextareaField.displayName = 'TextareaField';
