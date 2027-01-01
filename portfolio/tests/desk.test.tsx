import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AboutPage } from "../components/about/about-page";
import { DESK_THINGS, makers } from "../lib/desk-scene";

const built = (name: keyof typeof makers) => {
  const making = makers[name]();
  let steps = 0;
  let made = making.next();
  while (!made.done) { steps += 1; made = making.next(); }
  return { geometry: made.value.build(), steps };
};

test("every thing on the desk is whole, light enough for a phone, and stands on the floor", () => {
  let triangles = 0;
  for (const name of ["room", ...DESK_THINGS] as const) {
    const { geometry, steps } = built(name);
    const { position, normal, color } = geometry.attributes;
    assert.ok(position.count > 0 && normal.count === position.count && color.count === position.count, `${name} lacks a part`);
    assert.ok(Array.from(position.array).every(Number.isFinite), `${name} has a point that is no number`);
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox!;
    assert.ok(Math.max(-min.x, max.x, -min.z, max.z) < 9.9 && max.y < 10.4, `${name} leaves the room`);
    if (name !== "room") assert.ok(min.y > -0.05, `${name} sinks into the floor`);
    assert.ok(steps > 0, `${name} is made in one go`);
    triangles += (geometry.index?.count ?? position.count) / 3;
    geometry.dispose();
  }
  assert.ok(triangles < 60_000, `${triangles} triangles`);
});

test("everything on the desk leads to a part of About, and says which", () => {
  const html = renderToStaticMarkup(<AboutPage />);
  const links = [...html.matchAll(/<a href="#([^"]+)"[^>]*data-thing="([^"]+)"[^>]*>([^<]+)</g)];
  assert.deepEqual(links.map(([, , thing]) => thing), [...DESK_THINGS]);
  for (const [, id, thing, name] of links) {
    assert.ok(html.includes(`id="${id}"`), `${thing} leads nowhere`);
    assert.ok(name.trim(), `${thing} has no name`);
  }
  assert.equal(new Set(links.map(([, id]) => id)).size, links.length);
});
