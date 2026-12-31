import { useEffect, useId, useRef, useState } from "react";

export default function CustomSelect({ value, onChange, options, className = "", ...props }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const listId = useId();
  const selectedIndex = Math.max(0, options.findIndex((option) => String(option.value) === String(value)));
  const selected = options[selectedIndex];

  useEffect(() => {
    function closeOnOutside(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, []);

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(selectedIndex);
      } else {
        setActiveIndex((index) => (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      }
    }
    if (event.key === "Enter" && open) {
      event.preventDefault();
      onChange(options[activeIndex].value);
      setOpen(false);
    }
  }

  return (
    <span className={`custom-select ${className}`} ref={rootRef}>
      <button
        type="button"
        className="custom-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onKeyDown={handleKeyDown}
        onClick={() => { setActiveIndex(selectedIndex); setOpen((isOpen) => !isOpen); }}
        {...props}
      >
        <span>{selected?.label ?? ""}</span><span className="custom-select-arrow" aria-hidden="true">⌄</span>
      </button>
      {open && (
        <span className="custom-select-menu" role="listbox" id={listId} aria-label={props["aria-label"] || "Options"}>
          {options.map((option, index) => (
            <button
              type="button"
              role="option"
              aria-selected={String(option.value) === String(value)}
              className={`custom-select-option${index === activeIndex ? " selected" : ""}`}
              key={option.value}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => { onChange(option.value); setOpen(false); }}
            >
              {option.label}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
