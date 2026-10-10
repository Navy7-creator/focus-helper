import React from "react";

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="app-footer">
      <p>FocusKeeper ⓒ {year}</p>
    </footer>
  );
}

export default Footer;