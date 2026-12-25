"use client";
// A search box with a list under it, after the WAI-ARIA combobox pattern. It sets no styles but the ones that hide the
// spoken result count.
import {
  type CSSProperties,
  createElement,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { type CreateOptions, createSearch, type Entry, type Found, prepareSearch, type SearchOptions } from "./search.js";

/**
 * Searches a list as a query changes, for a site that draws its own list. Keep `items` and `options.entry` the same
 * between renders, or the list is prepared again each time.
 *
 * @param items The list.
 * @param query What has been typed.
 * @param options As for `createSearch`.
 * @returns The results.
 *
 * @example
 * ```ts
 * import { useDokokana } from "@johnmorrisdotca/dokokana/react";
 *
 * console.log(typeof useDokokana); // "function"
 * ```
 */
export function useDokokana<T>(items: readonly T[], query: string, options: CreateOptions<T> = {}): Found<T>[] {
  const { entry, limit, typos } = options;
  const search = useMemo(() => createSearch(items, { entry }), [items, entry]);
  return useMemo(() => search(query, { limit, typos }), [search, query, limit, typos]);
}

const WORDS = {
  en: { none: "No matches", one: "1 match", many: "{n} matches" },
  ja: { none: "見つかりません", one: "1件", many: "{n}件" },
};

/**
 * What the combobox is given.
 *
 * @example
 * ```ts
 * import type { DokokanaComboboxProps } from "@johnmorrisdotca/dokokana/react";
 *
 * const props: DokokanaComboboxProps<string> = { items: ["田中"], label: "Player", onSelect: () => {} };
 * console.log(props.items.length); // 1
 * ```
 */
export interface DokokanaComboboxProps<T> extends SearchOptions {
  items: readonly T[];
  /** What to search in an item. Needed when the items are not strings or entries. */
  entry?: CreateOptions<T>["entry"];
  /** The visible name of the box. */
  label: ReactNode;
  onSelect: (item: T, index: number) => void;
  /** The language of the words the box itself says. "en" when left out. */
  language?: "en" | "ja" | undefined;
  /** One row of the list. The written name, with what was typed in `<mark>`, when left out. */
  renderItem?: ((found: Found<T>) => ReactNode) | undefined;
  className?: string | undefined;
  inputProps?: InputHTMLAttributes<HTMLInputElement> | undefined;
}

const HIDDEN: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};

function marked(text: string, ranges: readonly [number, number][]): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start < at) continue;
    out.push(text.slice(at, start), createElement("mark", { key: start }, text.slice(start, end)));
    at = end;
  }
  out.push(text.slice(at));
  return out;
}

/**
 * A labelled search box with a list under it, after the WAI-ARIA combobox pattern.
 *
 * @param props The list, the label and what to do when a row is chosen.
 * @returns The element.
 *
 * @example
 * ```ts
 * import { DokokanaCombobox } from "@johnmorrisdotca/dokokana/react";
 * import { createElement } from "react";
 *
 * const element = createElement(DokokanaCombobox, { items: ["田中"], label: "Player", onSelect: () => {} });
 * console.log(element.type === DokokanaCombobox); // true
 * ```
 */
export function DokokanaCombobox<T = string | Entry>(props: DokokanaComboboxProps<T>): ReactElement {
  const { items, entry, label, onSelect, language = "en", renderItem, className, inputProps = {} } = props;
  const id = useId();
  const inputId = inputProps.id ?? `${id}-input`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  // The highlight belongs to an item, so that it stays with it when the list changes.
  const [active, setActive] = useState<{ item: T; place: number } | null>(null);
  const { limit = 10, typos } = props;
  const search = useMemo(() => prepareSearch(items, { entry }), [items, entry]);
  const { total, results } = useMemo(() => search(query, { limit, typos }), [search, query, limit, typos]);
  const shown = open && query.trim() !== "";
  const at = !shown || !active ? -1 : results[active.place]?.item === active.item ? active.place : results.findIndex((found) => found.item === active.item);
  const listbox = useRef<HTMLUListElement>(null);
  useEffect(() => {
    listbox.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at]);
  const written = (item: T): string => {
    const value = entry ? entry(item) : (item as string | Entry);
    return typeof value === "string" ? value : value.text;
  };

  function choose(found: Found<T>): void {
    setQuery(written(found.item));
    setOpen(false);
    setActive(null);
    onSelect(found.item, found.index);
  }

  function key(event: KeyboardEvent<HTMLInputElement>): void {
    inputProps.onKeyDown?.(event);
    // While Japanese is being typed, the keys belong to the input method: Enter confirms the word. Safari reports
    // that Enter with key code 229 after the composition has ended.
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return;
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (step && results.length) {
      event.preventDefault();
      setOpen(true);
      const from = at < 0 && step < 0 ? 0 : at;
      const next = shown ? (from + step + results.length) % results.length : step > 0 ? 0 : results.length - 1;
      setActive({ item: (results[next] as Found<T>).item, place: next });
    } else if (event.key === "Enter" && at >= 0) {
      event.preventDefault();
      choose(results[at] as Found<T>);
    } else if (event.key === "Escape") {
      // With no list to close and nothing to clear, the key is left to whatever stands around the box.
      const close = shown && results.length > 0;
      if (!close && !query) return;
      event.preventDefault();
      if (close) setOpen(false);
      else setQuery("");
      setActive(null);
    }
  }

  const words = WORDS[language];
  const count = total === 0 ? words.none : total === 1 ? words.one : words.many;

  return createElement(
    "div",
    { className },
    createElement("label", { id: `${id}-label`, htmlFor: inputId }, label),
    createElement("input", {
      type: "text",
      autoComplete: "off",
      spellCheck: false,
      ...inputProps,
      id: inputId,
      role: "combobox",
      "aria-autocomplete": "list",
      "aria-expanded": shown && results.length > 0,
      "aria-controls": `${id}-list`,
      "aria-activedescendant": at >= 0 ? `${id}-${at}` : undefined,
      value: query,
      onChange: (event) => {
        inputProps.onChange?.(event);
        setQuery(event.currentTarget.value);
        setOpen(true);
        setActive(null);
      },
      onKeyDown: key,
      onBlur: (event) => {
        inputProps.onBlur?.(event);
        setOpen(false);
      },
    }),
    createElement(
      "ul",
      { ref: listbox, id: `${id}-list`, role: "listbox", hidden: !(shown && results.length), "aria-labelledby": `${id}-label` },
      (shown ? results : []).map((found, i) =>
        createElement(
          "li",
          {
            key: found.index,
            id: `${id}-${i}`,
            role: "option",
            "aria-selected": i === at,
            // Keeps the focus in the box, so that the click arrives before the list closes.
            onMouseDown: (event) => event.preventDefault(),
            onClick: () => choose(found),
          },
          renderItem ? renderItem(found) : marked(written(found.item), found.ranges),
        ),
      ),
    ),
    createElement("div", { role: "status", style: HIDDEN }, shown ? count.replace("{n}", String(total)) : ""),
  );
}
