const { createWriteStream } = require('fs');
const out = createWriteStream('./test-data/large.csv');
out.write('id,name,age,salary,department\n');
const depts = ['Engineering', 'Sales', 'HR', 'Finance'];
for (let i = 1; i <= 1_000_000; i++) {
  out.write(`${i},User${i},${20 + (i % 45)},${30000 + (i % 70000)},${depts[i % 4]}\n`);
}
out.end(() => console.log('Done — 1M rows generated'));