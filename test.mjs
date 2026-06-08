import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('./core.js');
let fails = 0;
const ok = (n, c) => { if (!c) { fails++; console.error('  FAIL: ' + n); } };
const approx = (a, b) => Math.abs(a - b) < 1e-9;

const inv=C.invert(new Uint8ClampedArray([10,20,30,255])); ok('invert', inv[0]===245&&inv[3]===255);const gs=C.grayscale(new Uint8ClampedArray([255,0,0,255])); ok('grayscale red ~76', gs[0]===76);

if (fails) { console.error('image-tools/photo-filters: ' + fails + ' failed'); process.exit(1); }
else console.log('image-tools/photo-filters: ok');
