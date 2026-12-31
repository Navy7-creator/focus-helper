import CustomSelect from "./CustomSelect";

const themes = [
  { value: "nordic-slate", label: "Nordic Slate" },
  { value: "cyberpunk-neon", label: "Cyberpunk Neon" },
  { value: "forest-matcha", label: "Forest Matcha" },
  { value: "warm-espresso", label: "Warm Espresso" },
];

export default function ThemeSelector({ value, onChange }) {
  return (
    <CustomSelect
      className="theme-selector"
      value={value}
      onChange={onChange}
      options={themes}
      aria-label="Choose color theme"
    />
  );
}
