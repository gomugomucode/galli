import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const b=await chromium.connectOverCDP('http://127.0.0.1:9222');
const p=b.contexts()[0].pages()[0];
const css=await p.evaluate(()=>[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText).filter(t=>t.includes('#who0')||t.includes('.who0')||t.includes('#title .faces'))}catch{return []}}).join('\n'));
await writeFile('public/content/riders.css',css);
console.log(css.length);
await b.close();
