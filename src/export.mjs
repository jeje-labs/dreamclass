import './canvas.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createCharacter } from './characters.mjs';

await mkdir('models', { recursive: true });
const exporter = new GLTFExporter();
for (const role of ['mongmong', 'haemong']) {
  for (const mood of ['smile', 'joy', 'sleep', ...(role === 'mongmong' ? ['worry', 'strap'] : [])]) {
    const character = createCharacter(role, mood);
    const data = await exporter.parseAsync(character, { binary: true, trs: true });
    await writeFile(`models/${role}-${mood}.glb`, new Uint8Array(data));
  }
}

const pair = [createCharacter('mongmong', 'strap'), createCharacter('haemong')];
pair[0].position.set(-1.17, 0, 0.12);
pair[0].rotation.y = 0.39;
pair[0].getObjectByName('Head').rotation.y = -0.088;
pair[1].position.x = 1.16;
pair[1].rotation.y = -0.425;
const mentorHead = pair[1].getObjectByName('Head');
mentorHead.rotation.set(0, 0.065, 0.015);
const bytes = await exporter.parseAsync(pair, { binary: true, trs: true });
await writeFile('models/pair.glb', new Uint8Array(bytes));
