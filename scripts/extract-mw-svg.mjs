import fs from "fs";
import path from "path";

const src = process.argv[2];
if (!src) {
  console.error("Usage: node extract-mw-svg.mjs <path-to-js>");
  process.exit(1);
}

const WIDTH = 660.46;
const HEIGHT = 1206.46;
const HALF_WIDTH = 330.23;

const content = fs.readFileSync(src, "utf8");

function sectionBefore(displayName) {
  const idx = content.indexOf(`displayName="${displayName}"`);
  if (idx < 0) throw new Error(`Missing ${displayName}`);
  const start = content.lastIndexOf('viewBox:"0 0 660.46 1206.46"', idx);
  const prevDisplay =
    displayName === "MaleFront"
      ? content.indexOf('displayName="MaleBack"')
      : -1;
  const end = prevDisplay > start ? prevDisplay : idx;
  return content.slice(start, end);
}

function isValidPathD(d) {
  return d.length > 4 && /^[Mm]/.test(d);
}

function extractBodyPaths(section) {
  const bodyIdx = section.indexOf('id:"body",className:"body-map__model"');
  if (bodyIdx < 0) return [];

  const jointMarkers = [
    'id:"shoulders"',
    'id:"ankles"',
    'id:"knees"',
    'id:"elbow"',
  ];
  let endIdx = -1;
  for (const marker of jointMarkers) {
    const i = section.indexOf(marker, bodyIdx + 20);
    if (i > 0 && (endIdx < 0 || i < endIdx)) endIdx = i;
  }
  const chunk = section.slice(bodyIdx, endIdx > 0 ? endIdx : bodyIdx + 250000);

  const paths = [];
  for (const m of chunk.matchAll(/d:"([^"]+)"/g)) {
    if (!isValidPathD(m[1])) continue;
    paths.push({ type: "path", d: m[1] });
  }
  for (const m of chunk.matchAll(
    /x1:"([^"]+)",y1:"([^"]+)",x2:"([^"]+)",y2:"([^"]+)"/g,
  )) {
    paths.push({
      type: "line",
      x1: m[1],
      y1: m[2],
      x2: m[3],
      y2: m[4],
    });
  }
  return paths;
}

function extractMuscles(section) {
  const muscles = {};

  function add(id, paths) {
    if (!paths.length) return;
    const unique = new Set([...(muscles[id] ?? []), ...paths]);
    muscles[id] = [...unique];
  }

  const re =
    /\(0,o\.jsx[s]?\)\("g",\{id:"([^"]+)",className:`bodymap[^`]*`(?:,fill:"[^"]*")?,children:(\[[\s\S]*?\])\}\)/g;
  let m;
  while ((m = re.exec(section)) !== null) {
    const paths = [...m[2].matchAll(/d:"([^"]+)"/g)]
      .map((x) => x[1])
      .filter(isValidPathD);
    add(m[1], paths);
  }

  const re2 =
    /\(0,o\.jsx[s]?\)\("g",\{className:`bodymap[^`]*`,id:"([^"]+)",children:(\[[\s\S]*?\])\}\)/g;
  while ((m = re2.exec(section)) !== null) {
    const paths = [...m[2].matchAll(/d:"([^"]+)"/g)]
      .map((x) => x[1])
      .filter(isValidPathD);
    add(m[1], paths);
  }

  const reSingle =
    /\(0,o\.jsx\)\("g",\{id:"([^"]+)",className:`bodymap[^`]*`,children:\(0,o\.jsx\)\("path",\{d:"([^"]+)"/g;
  while ((m = reSingle.exec(section)) !== null) {
    if (isValidPathD(m[2])) add(m[1], [m[2]]);
  }

  const reFill =
    /id:"([^"]+)",className:`bodymap[^`]*`,fill:"[^"]*",children:\(0,o\.jsx\)\("path",\{d:"([^"]+)"/g;
  while ((m = reFill.exec(section)) !== null) {
    if (isValidPathD(m[2])) add(m[1], [m[2]]);
  }

  const reHands =
    /id:"hands",className:\(0,s\.classNames\)\([^)]+\),children:(\[[\s\S]*?\])\}\)/g;
  while ((m = reHands.exec(section)) !== null) {
    const paths = [...m[1].matchAll(/d:"([^"]+)"/g)]
      .map((x) => x[1])
      .filter(isValidPathD);
    add("hands", paths);
  }

  return muscles;
}

const backSection = sectionBefore("MaleBack");
const frontSection = sectionBefore("MaleFront");

const out = {
  width: WIDTH,
  height: HEIGHT,
  halfWidth: HALF_WIDTH,
  front: {
    viewBox: `0 0 ${HALF_WIDTH} ${HEIGHT}`,
    bodyOutline: extractBodyPaths(frontSection),
    muscles: extractMuscles(frontSection),
  },
  back: {
    viewBox: `0 0 ${HALF_WIDTH} ${HEIGHT}`,
    bodyOutline: extractBodyPaths(backSection),
    muscles: extractMuscles(backSection),
  },
};

const outPath = path.join(process.cwd(), "src", "lib", "body-map", "musclewiki-map.json");
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

console.log("Front muscles:", Object.keys(out.front.muscles).sort().join(", "));
console.log("Back muscles:", Object.keys(out.back.muscles).sort().join(", "));
console.log(
  "Outline paths: front",
  out.front.bodyOutline.length,
  "back",
  out.back.bodyOutline.length,
);
console.log("Wrote", outPath);
