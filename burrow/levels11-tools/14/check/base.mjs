import {quick, go} from './auto.mjs'; import {verdict, F} from './mine.mjs';
for (const [n, o] of [['plain', {}], ['bx 370', {bx: 370}], ['bx 340', {bx: 340}], ['bx 292', {bx: 292}], ['gx 100', {gx: 100}], ['gx 280', {gx: 280}], ['long wait', {wait: 40}]]) { const t = Date.now(), s = go(quick(), o); console.log(n.padEnd(10), verdict(s), (Date.now() - t) + ' ms', s.log.filter((l) => /auto|LOST|drop/.test(l)).slice(0, 9).join(' | ')); }
for (const dt of [1 / 60, 0.05, 1 / 20, 0.1]) { const s = go(quick(), {}, 170, dt); console.log('dt', dt.toFixed(3), verdict(s)); }
