const FilterStream = require('./transforms/filter');
const { ObjectToJson, ObjectToCsv, JsonToObject } = require('./transforms/convert');
const fs = require('fs');
const { pipeline } = require('stream/promises');
const csv = require('csv-parser');
const computeStats = require('./transforms/stats');

async function buildPipeline(input, output, operation, field = '', operator = '', value = '', format = '') {
    if (operation === 'transform' && format !== 'csv' && format !== 'json') {
        throw new Error(`Unsupported format: "${format}"`);
    }

    const readable = fs.createReadStream(input);
    const writable = fs.createWriteStream(output);

    try {
        switch (operation) {
            case 'filter':
                await pipeline(
                    readable,
                    csv(),
                    new FilterStream(field, operator, value),
                    new ObjectToCsv(),
                    writable
                );
                break;

            case 'transform':
                if (format === 'json') {
                    await pipeline(readable, csv(), new ObjectToJson(), writable);
                } else {
                    await pipeline(readable, new JsonToObject(), new ObjectToCsv(), writable);
                }
                break;
            case 'stats':
                if (!field) {
                    throw new Error('Field is required for stats operation');
                }
                await computeStats(input, output, field);
                break;
            default:
                throw new Error(`Unsupported operation: "${operation}"`);
        }
    } catch (err) {
        writable.destroy();
        throw err;
    }
}

module.exports = buildPipeline;