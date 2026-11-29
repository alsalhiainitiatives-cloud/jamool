"use client";

import { CartoonIcon, type CartoonIconName } from "./CartoonIcon";
import "./cartoon-picker.css";

type Choice<Value extends string> = {
  value: Value;
  label: string;
  caption: string;
  icon: CartoonIconName;
};

export function CartoonPicker<Value extends string>({ label, selected, choices, onChange }: {
  label: string;
  selected: Value;
  choices: readonly Choice<Value>[];
  onChange: (value: Value) => void;
}) {
  return (
    <div role="group" aria-label={label} className="jamool-icon-picker">
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          aria-label={choice.label}
          aria-pressed={selected === choice.value}
          onClick={() => onChange(choice.value)}
        >
          <span className="jamool-icon-picture"><CartoonIcon name={choice.icon} /></span>
          <span className="jamool-icon-caption" aria-hidden="true">{choice.caption}</span>
        </button>
      ))}
    </div>
  );
}
