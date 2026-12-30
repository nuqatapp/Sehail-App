import { expect, test } from "@jest/globals";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";

const screens = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? screens(join(folder, entry.name)) : entry.name.endsWith(".tsx") ? [join(folder, entry.name)] : [],
  );

// Phones swap left and right when the app is right to left, so these would land on the wrong side.
test.each(screens(join(__dirname, "../../app")))("%s has no fixed left or right", (file) => {
  const code = readFileSync(file, "utf8");
  expect(code).not.toMatch(/textAlign: "(left|right)"/);
  expect(code).not.toMatch(/(margin|padding|border)(Left|Right)/);
});

test("the compass keeps east on the right", () => {
  const code = readFileSync(join(__dirname, "../../app/compass.tsx"), "utf8");
  expect(code).toMatch(/compassInner: \{[^}]*direction: "ltr"/);
});
