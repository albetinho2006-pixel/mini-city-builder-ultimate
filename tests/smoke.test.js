"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("app.js tem sintaxe JavaScript válida", () => {
  assert.doesNotThrow(() => new vm.Script(read("app.js"), { filename: "app.js" }));
});

test("todos os IDs usados directamente pelo app existem no HTML", () => {
  const app = read("app.js");
  const html = read("index.html");
  const used = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map(match => match[1]);
  const missing = [...new Set(used)].filter(id => !html.includes(`id="${id}"`) && !html.includes(`id='${id}'`));
  assert.deepEqual(missing, []);
});

test("a interface inclui canvas, controlos e acções essenciais", () => {
  const html = read("index.html");
  for (const id of ["world", "money", "population", "income", "crimeBtn", "sportsBtn", "saveBtn", "resetBtn"]) {
    assert.ok(html.includes(`id="${id}"`) || html.includes(`id='${id}'`), "ID ausente: " + id);
  }
});

test("o service worker guarda os recursos essenciais para uso offline", () => {
  const sw = read("sw.js");
  for (const asset of ["./index.html", "./styles.css", "./app.js", "./manifest.webmanifest"]) {
    assert.ok(sw.includes(asset), "recurso ausente da cache: " + asset);
  }
  assert.match(sw, /addEventListener\(["']fetch["']/);
  assert.match(sw, /caches\.match\(["']\.\/index\.html["']\)/);
});

test("o jogo mantém funções essenciais de economia, ciclo e modo offline", () => {
  const app = read("app.js");
  for (const token of ["function economySnapshot()", "function cycle()", "function save()", "function load()", "navigator.serviceWorker.register"]) {
    assert.ok(app.includes(token), "função ou integração ausente: " + token);
  }
});
