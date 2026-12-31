// Run the same switch logic against different canvas sizes and display clocks.
const {execFileSync} = require('node:child_process');
const cases = [
  {WIDTH: 716, DPR: 1, POINTER: 'mouse', HZ: 60},
  {WIDTH: 355, DPR: 3, POINTER: 'touch', HZ: 60},
  {WIDTH: 360, DPR: 2, POINTER: 'touch', HZ: 120},
  {WIDTH: 340, DPR: 1, POINTER: 'touch', HZ: 60, SILENT: '1'}
];
for (const profile of cases) {
  execFileSync(process.execPath, ['tests/motion.cjs'], {
    env: {...process.env, SILENT: '', ...profile},
    stdio: 'inherit'
  });
}
