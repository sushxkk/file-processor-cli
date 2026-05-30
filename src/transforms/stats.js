const { Worker } = require('worker_threads');
const path  = require('path');
const fs = require('fs');
const csv = require('csv-parser');

function collectRecords(input) {
    return new Promise((resolve, reject) => {
        const records = [];
        fs.createReadStream(input)
            .pipe(csv())
            .on('data', row => records.push(row))
            .on('end',  ()  => resolve(records))
            .on('error', reject);
    });
}

function runWorker(records, field) {
    return new Promise((resolve, reject) => {
        const worker = new Worker(
            path.resolve(__dirname, '../workers/compute.js'),
            { workerData: { records, field } }   
        );

        worker.on('message', resolve);  
        worker.on('error',   reject);
        worker.on('exit', code => {
            if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
        });
    });
}

async function computeStats(input, output, field) {

    const records = await collectRecords(input);
    console.time('with-worker');
    const result = await runWorker(records, field);
    console.timeEnd('with-worker');

    console.log('\nStats result:', result);

    fs.writeFileSync(output, JSON.stringify(result, null, 2));
}

module.exports = computeStats;