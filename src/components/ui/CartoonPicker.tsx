"use client";

import { CartoonIcon, type CartoonIconName } from "./CartoonIcon";
import { WorldIcon, type WorldIconName } from "./WorldIcon";
import "./cartoon-picker.css";

type Choice<Value extends string, Name extends string> = {
  value: Value;
  label: string;
  caption: string;
  icon: Name;
};

export function CartoonPicker<Value extends string>({ label, selected, onChange, ...style }: {
  label: string;
  selected: Value;
  onChange: (value: Value) => void;
} & ({ monochrome: true; choices: readonly Choice<Value, WorldIconName>[] } | { monochrome?: false; choices: readonly Choice<Value, CartoonIconName>[] })) {
  return (
    <div role="group" aria-label={label} className="jamool-icon-picker">
      {style.choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          aria-label={choice.label}
          aria-pressed={selected === choice.value}
          onClick={() => onChange(choice.value)}
        >
          <span className="jamool-icon-picture">{style.monochrome ? <WorldIcon name={choice.icon as WorldIconName} size={56} /> : <CartoonIcon name={choice.icon as CartoonIconName} />}</span>
          <span className="jamool-icon-caption" aria-hidden="true">{choice.caption}</span>
        </button>
      ))}
    </div>
  );
}
