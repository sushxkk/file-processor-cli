const { workerData, parentPort } = require('worker_threads');

function computeStats(records, field) {
    const values = records
        .map(r => parseFloat(r[field]))
        .filter(v => !isNaN(v));

    if (values.length === 0) {
        return { field, count: 0, average: null, min: null, max: null };
    }

    const count = values.length;
    const average = values.reduce((sum, v) => sum + v, 0) / count;
    const min = values.reduce((a, b) => a < b ? a : b);
    const max = values.reduce((a, b) => a > b ? a : b);

    return { field, count, average, min, max };
}

// workerData is whatever we pass in when creating the Worker
const { records, field } = workerData;

const result = computeStats(records, field);

// send result back to the main thread
parentPort.postMessage(result);