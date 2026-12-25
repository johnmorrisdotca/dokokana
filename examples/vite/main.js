import { createSearch } from "@johnmorrisdotca/dokokana";

const search = createSearch([{ text: "田中 雅美", reading: "たなか まさみ" }]);
const input = document.querySelector("#q");
const draw = () =>
  document.querySelector("#out").replaceChildren(
    ...search(input.value).map(({ item }) => Object.assign(document.createElement("li"), { textContent: item.text })),
  );
input.addEventListener("input", draw);
draw();
