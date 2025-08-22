import React from "react";
import { ReactNode } from "react";
import clsx from "clsx";

/**
 * Props for RadioGroup component.
 * @typedef {Object} RadioGroupProps
 * @property {string} [legend] - Legend text for the fieldset.
 * @property {string} [name] - Name attribute for radio inputs.
 * @property {string} [value] - Currently selected value.
 * @property {function} [onChange] - Change handler.
 * @property {boolean} [disabled] - Disabled state for all radios.
 * @property {string} [className] - Additional class names.
 * @property {ReactNode} [children] - Radio options as children.
 */

interface RadioGroupProps<T extends string = string> {
  legend?: string;
  name: string;
  value?: T;
  onChange?: (value: T) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

const RadioGroup = <T extends string = string>({
  legend,
  name,
  value,
  onChange,
  disabled = false,
  className,
  children,
}: RadioGroupProps<T>) => {
  return (
    <fieldset className={clsx("border-none p-0 m-0", className)}>
      {legend && (
        <legend className="text-sm font-medium text-gray-dark mb-2">
          {legend}
        </legend>
      )}
      <div className="flex flex-col gap-2">
        {React.Children.map(children, child => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child as React.ReactElement<any>, {
              name,
              checked: (child.props as any).value === value,
              disabled: disabled || (child.props as any).disabled,
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                if (onChange) {
                  onChange(e.target.value as T);
                }
              },
            });
          }
          return child;
        })}
      </div>
    </fieldset>
  );
};

export default RadioGroup;
