import "@johnmorrisdotca/kazoku-ui/language-picker/define";
import "@johnmorrisdotca/kazoku-ui/menu/define";
import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { createSearch, type Entry, fold } from "../src/index.js";
import { DokokanaCombobox } from "../src/react.js";
import { WORDS } from "./words.js";

type Key = keyof typeof WORDS.en;
interface Person {
  text: string;
  reading: string;
  auto: string;
}
interface Table {
  id: string;
  note: string;
  heads: string[];
  rows: { ours: boolean; cells: { words: string }[] }[];
}

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const language = (): "en" | "ja" => (document.documentElement.lang.startsWith("ja") ? "ja" : "en");
const say = (key: Key) => WORDS[language()][key];
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, words = "") => {
  const node = document.createElement(tag);
  node.textContent = words;
  return node;
};

const data = (await (await fetch("people.json")).json()) as { people: Person[]; facts: Record<string, string> };
const tables = (await (await fetch("tables.json")).json()) as Record<"en" | "ja", Table[]>;
const people = data.people;
const input = $("q") as HTMLInputElement;
let source: "reading" | "auto" = "reading";
let chosenTable = "lost";
let chosen = "";

const lists = {
  reading: people.map((p): Entry => ({ text: p.text, reading: p.reading })),
  auto: people.map((p): Entry => ({ text: p.text, reading: p.auto })),
};
function engines(list: Entry[]) {
  const search = createSearch(list);
  const keys = list.map((e) => {
    const reading = e.reading as string;
    return [e.text, reading, reading.replace(" ", ""), reading.split(" ").reverse().join(" ")];
  });
  return {
    ours: (q: string) => search(q).map((f) => f.index),
    plain: (q: string) => keys.flatMap((k, i) => (k.some((s) => s.includes(q)) ? [i] : [])),
  };
}
const found = { reading: engines(lists.reading), auto: engines(lists.auto) };

function row(i: number): HTMLElement {
  const person = people[i] as Person;
  const shown = person[source];
  const reading = make("span", shown);
  reading.className = shown.replace(" ", "") === person.reading.replace(" ", "") ? "reading" : "reading wrong";
  const name = make("span", person.text);
  name.className = "name";
  const item = make("li");
  item.append(name, reading);
  return item;
}

function draw(): void {
  const q = input.value.trim();
  const everyone = people.map((_, i) => i);
  for (const side of ["ours", "plain"] as const) {
    const results = q ? found[source][side](q) : everyone;
    $(side).replaceChildren(...results.slice(0, 20).map(row));
    $(`${side}-count`).textContent = String(results.length);
  }
  $("form").textContent = fold(q);
}

/** Queries made from a person who is in the list, so that every button finds somebody. */
function examples(): string[] {
  const person = people.find((p) => p.text.startsWith("田中 ")) ?? (people[0] as Person);
  const [family = "", given = ""] = person.reading.split(" ");
  return ["tanka", "tanaka", "たなか", "タナカ", "田中", "たなk", `tanaka ${fold(given)}`, `${fold(given)} tanaka`, "satou", "satoh", "suzki", family + given.slice(0, 1)];
}
$("examples").replaceChildren(
  ...examples().map((q) => {
    const button = make("button", q);
    button.type = "button";
    button.className = "fam-button";
    button.addEventListener("click", () => {
      input.value = q;
      draw();
    });
    return button;
  }),
);
input.addEventListener("input", draw);
$("source").addEventListener("click", (event) => {
  const button = (event.target as Element).closest("button");
  if (!button) return;
  source = button.dataset["source"] === "auto" ? "auto" : "reading";
  for (const one of $("source").querySelectorAll("button")) one.setAttribute("aria-pressed", String(one === button));
  draw();
});

// ---- The box ----

const root = createRoot($("combobox"));
function drawBox(): void {
  root.render(
    createElement(
      "div",
      { className: "box", lang: language() },
      createElement(DokokanaCombobox<Entry>, {
        items: lists.reading,
        label: say("player"),
        language: language(),
        onSelect: (entry: Entry) => {
          chosen = entry.text;
          drawBox();
        },
      }),
      createElement("p", { className: "quiet" }, chosen ? say("chosen").replace("{name}", chosen) : say("nothing")),
    ),
  );
}

// ---- Compare ----

const NAMES: Record<string, Key> = { lost: "lost", five: "five", first: "first", nonsense: "nonsense", built: "built", readings: "readingsTable", size: "size", speed: "speed" };
function drawTable(): void {
  const all = tables[language()];
  $("tables").replaceChildren(
    ...all.map((one) => {
      const button = make("button", say(NAMES[one.id] as Key));
      button.type = "button";
      button.className = "fam-button";
      button.setAttribute("aria-pressed", String(one.id === chosenTable));
      button.addEventListener("click", () => {
        chosenTable = one.id;
        drawTable();
      });
      return button;
    }),
  );
  const table = all.find((one) => one.id === chosenTable) as Table;
  $("table-note").textContent = table.note;
  const element = make("table");
  const head = element.createTHead().insertRow();
  head.append(...table.heads.map((h) => make("th", h)));
  const body = element.createTBody();
  for (const { cells } of table.rows) {
    const line = body.insertRow();
    cells.forEach((cell, i) => {
      const node = make(i === 0 ? "th" : "td", cell.words);
      if (i && !Number.isNaN(Number.parseFloat(cell.words))) node.className = "number";
      line.append(node);
    });
  }
  $("table").replaceChildren(element);
}

// ---- Tabs and language ----

const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
function show(tab: HTMLButtonElement): void {
  for (const one of tabs) {
    one.setAttribute("aria-selected", String(one === tab));
    one.tabIndex = one === tab ? 0 : -1;
    $(one.getAttribute("aria-controls") as string).hidden = one !== tab;
  }
}
for (const [at, tab] of tabs.entries()) {
  tab.addEventListener("click", () => {
    show(tab);
    history.replaceState(history.state, "", `#${tab.getAttribute("aria-controls")}`);
  });
  tab.addEventListener("keydown", (event) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = tabs[(at + step + tabs.length) % tabs.length] as HTMLButtonElement;
    next.focus();
    next.click();
  });
}
const fromAddress = () => show(tabs.find((tab) => `#${tab.getAttribute("aria-controls")}` === location.hash) ?? (tabs[0] as HTMLButtonElement));
addEventListener("hashchange", fromAddress);

function speak(): void {
  for (const node of document.querySelectorAll<HTMLElement>("[data-say]")) node.textContent = say(node.dataset["say"] as Key);
  for (const node of document.querySelectorAll<HTMLElement>("[data-say-label]")) node.setAttribute("aria-label", say(node.dataset["sayLabel"] as Key));
  const folder = language() === "ja" ? "ja/" : "";
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-docs]")) link.href = `docs/${folder}`;
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-guide]")) link.href = `docs/${folder}guides/${link.dataset["guide"]}.html`;
  document.title = say("title");
  $("measured").textContent = say("measured")
    .replace("{people}", data.facts["auto.people"] as string)
    .replace("{athletes}", data.facts["auto.athletes"] as string);
  drawBox();
  drawTable();
}
new MutationObserver(speak).observe(document.documentElement, { attributeFilter: ["lang"] });

input.value = "tanka";
fromAddress();
speak();
draw();
