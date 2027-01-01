/**
 * Revisa que data/clinicas-titulos.json tenga los mismos títulos, en el mismo
 * orden, que data/clinicas-tecnicas.json. El formulario de contacto usa el
 * archivo corto para no mandar el completo al navegador.
 *
 * Uso: node scripts/test-clinicas-titulos.js
 */
/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert");
const titulos = require("../data/clinicas-titulos.json");
const { clinicas } = require("../data/clinicas-tecnicas.json");

assert.deepStrictEqual(titulos, clinicas.map((c) => c.titulo));
console.log(`Títulos de clínicas: ${titulos.length} coinciden.`);
