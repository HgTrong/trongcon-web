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
  const ys = pairs.map((m) => parseFloat(m[2]));
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    cx: (Math.min(...xs) + Math.max(...xs)) / 2,
  };
}

function extractMuscles(section) {
  const muscles = {};
  const re2 =
    /\(0,o\.jsx[s]?\)\("g",\{id:"([^"]+)",className:`bodymap[^`]*`(?:,fill:"[^"]*")?,children:(\[[\s\S]*?\])\}\)/g;
  let m;
  while ((m = re2.exec(section)) !== null) {
    const paths = [...m[2].matchAll(/d:"([^"]+)"/g)]
      .map((x) => x[1])
      .filter((d) => d.length > 30);
    muscles[m[1]] = (muscles[m[1]] || []).concat(paths);
  }
  const re3 =
    /\(0,o\.jsx[s]?\)\("g",\{className:`bodymap[^`]*`,id:"([^"]+)",children:(\[[\s\S]*?\])\}\)/g;
  while ((m = re3.exec(section)) !== null) {
    const paths = [...m[2].matchAll(/d:"([^"]+)"/g)]
      .map((x) => x[1])
      .filter((d) => d.length > 30);
    muscles[m[1]] = (muscles[m[1]] || []).concat(paths);
  }
  return muscles;
}

for (const name of ["MaleFront", "MaleBack"]) {
  const sec = section(name);
  const m = extractMuscles(sec);
  console.log(`\n=== ${name} ===`);
  for (const [id, paths] of Object.entries(m).sort()) {
    paths.forEach((d, i) => {
      const b = pathBounds(d);
      const side = b.cx < SPLIT ? "LEFT" : "RIGHT";
      console.log(
        `${id}[${i}] ${side} cx=${b.cx.toFixed(1)} x=${b.minX.toFixed(0)}-${b.maxX.toFixed(0)}`,
      );
    });
  }
}
