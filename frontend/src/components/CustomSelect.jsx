import { useEffect, useRef, useState } from "react";

function CustomSelect({ value, onChange, options, className = "", ...props }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selected = options.find((option) => String(option.value) === String(value)) || options[0];

  useEffect(() => {
    function closeOnOutside(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, []);

  return (
    <span className={`custom-select ${className} ${open ? "custom-select-open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className="custom-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        {...props}
      >
        {selected?.label}
        <span className="custom-select-arrow" aria-hidden="true">⌄</span>
      </button>
      {open && (
        <span className="custom-select-menu" role="listbox" aria-label={props["aria-label"]}>
          {options.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={String(option.value) === String(value)}
              className="custom-select-option"
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}

export default CustomSelect;
