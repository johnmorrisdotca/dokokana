// A page with the combobox alone, whose list and place a test can change.
import { createElement, useState } from "react";
import { createRoot } from "react-dom/client";
import { DokokanaCombobox } from "../../src/react.js";

declare global {
  interface Window {
    setItems: (items: string[]) => void;
    start: (items: string[], options?: { shadow?: boolean; inputId?: string }) => void;
  }
}

interface Given {
  first: string[];
  inputId?: string | undefined;
}

function Box({ first, inputId }: Given) {
  const [items, setItems] = useState(first);
  window.setItems = setItems;
  return createElement(
    "div",
    null,
    createElement("style", null, "ul { max-height: 60px; overflow: auto } li { height: 30px }"),
    createElement(DokokanaCombobox<string>, { items, label: "Name", onSelect() {}, inputProps: inputId ? { id: inputId } : {} }),
  );
}

window.start = (first, { shadow, inputId } = {}) => {
  const host = document.body.appendChild(document.createElement("div"));
  const inside = shadow ? host.attachShadow({ mode: "open" }).appendChild(document.createElement("div")) : host;
  createRoot(inside).render(createElement(Box, { first, inputId }));
};
