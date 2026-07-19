import fs from "fs";

const src = process.argv[2];
const content = fs.readFileSync(src, "utf8");
const SPLIT = 330.23;

function section(name) {
  const idx = content.indexOf(`displayName="${name}"`);
  const start = content.lastIndexOf('viewBox:"0 0 660.46 1206.46"', idx);
  const prev = name === "MaleFront" ? content.indexOf('displayName="MaleBack"') : -1;
  const end = prev > start ? prev : idx;
  return content.slice(start, end);
}

function pathBounds(d) {
  const pairs = [...d.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)];
  const xs = pairs.map((m) => parseFloat(m[1]));
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    cx: (Math.min(...xs) + Math.max(...xs)) / 2,
  };
}

function extractBodyPaths(section) {
  const bodyIdx = section.indexOf('id:"body",className:"body-map__model"');
  const jointMarkers = ['id:"shoulders"', 'id:"ankles"', 'id:"knees"', 'id:"elbow"'];
  let endIdx = -1;
  for (const marker of jointMarkers) {
    const i = section.indexOf(marker, bodyIdx + 20);
    if (i > 0 && (endIdx < 0 || i < endIdx)) endIdx = i;
  }
  const chunk = section.slice(bodyIdx, endIdx > 0 ? endIdx : bodyIdx + 250000);
  return [...chunk.matchAll(/d:"([^"]+)"/g)].map((m) => m[1]);
}

for (const name of ["MaleFront", "MaleBack"]) {
  const paths = extractBodyPaths(section(name));
  console.log(`\n=== ${name} outline (${paths.length} paths) ===`);
  paths.forEach((d, i) => {
    const b = pathBounds(d);
    const side = b.cx < SPLIT ? "LEFT" : "RIGHT";
    console.log(
      `[${i}] ${side} cx=${b.cx.toFixed(1)} x=${b.minX.toFixed(0)}-${b.maxX.toFixed(0)}`,
    );
  });
}
