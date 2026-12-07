import assert from 'node:assert/strict';import fs from 'node:fs';import {parseRows,calculate} from '../docs/.vitepress/theme/data/proposal-engine.mjs';
const p=JSON.parse(fs.readFileSync(new URL('../docs/.vitepress/theme/data/proposal-presets.json',import.meta.url))).items[0];
for(const v of Object.values(p.variants))assert.equal(parseRows(v).length,70);
const r=calculate(parseRows(p.variants.cashflow),{premium:p.premium,term:p.term,d1:8,d2:10});
assert.equal(r.cost,2410000);assert.equal(r.rows[24].cumulative,3000000);assert.equal(r.rows[24].total,3633134);assert.equal((r.rows[24].irr*100).toFixed(2),'5.96');assert.equal(r.rows[25].withdraw,0);assert.throws(()=>parseRows('2 0 1 1 2'));
console.log('Proposal calculation checks passed');
assert.equal(r.rows[69].total,82663996);assert.equal(parseRows(p.variants.growth)[69].total,181733167);assert.equal(r.rows[5].irr.toFixed(6),'0.009347');

const gsh=JSON.parse(fs.readFileSync(new URL('../docs/.vitepress/theme/data/proposal-presets.json',import.meta.url))).items.find(x=>x.id==='gsh-usd-500k-5y-age9');
for(const v of Object.values(gsh.variants))assert.equal(parseRows(v).length,111);
const g=calculate(parseRows(gsh.variants.cashflow),{premium:500000,term:5,d1:8,d2:10});assert.equal(g.cost,2410000);assert.equal(g.rows[50].total,20001471);assert.equal(g.rows[50].cumulative,3000000);assert.equal(g.rows[25].withdraw,0);
