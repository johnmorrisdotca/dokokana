import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DokokanaCombobox } from "../src/react.js";

describe("DokokanaCombobox on a server", () => {
  it("renders a labelled, closed combobox with no styles on what is seen", () => {
    const html = renderToString(createElement(DokokanaCombobox, { items: ["田中"], label: "Player", onSelect() {} }));
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('role="listbox"');
    expect(html.match(/style=/g)).toHaveLength(1);
  });
});
