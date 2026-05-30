const { program } = require('commander');
const pipeline = require('./pipeline')

program
    .requiredOption('-i, --input <file>', 'Input file path')
    .requiredOption('-o, --output <file>', 'Output file path')
    .requiredOption('--op <operation>', 'Operation: filter | transform | sort | stats')
    // Optional flags (only needed for certain ops)
    .option('--field <field>', 'Field/column to operate on')
    .option('--gt <number>', 'Greater-than filter value', parseFloat)
    .option('--lt <number>', 'Less-than filter value', parseFloat)
    .option('--eq <number>', 'Equal-to filter value', parseFloat)
    .option('--format <format>', 'Output format: json | csv');

program.parse(process.argv);

const opts = program.opts();
// console.log(opts);

let operator;
let value;

if (opts.op === 'filter') {
    if (!opts.field) {
        console.error("Field is required for filter operation");
        process.exit(1);
    }
    if (!operator) {
        console.error("One of gt, lt or eq is required for filter operation");
        process.exit(1);
    }
    if (opts.gt != undefined) {
        operator = 'gt';
        value = opts.gt;
    }
    else if (opts.lt != undefined) {
        operator = 'lt';
        value = opts.lt;
    }
    else if (opts.eq != undefined) {
        operator = 'eq';
        value = opts.eq;
    }
}
if (opts.op === 'stats') {
    if (!opts.field) {
        console.error("Field is required for stats operation");
        process.exit(1);
    }
}
if (opts.op === 'transform') {
    if (!opts.format) {
        console.error("Format is required for transform operation");
        process.exit(1);
    }
}

if (opts.op === 'stats') {
    if (!opts.field) {
        console.error("Field is required for stats operation");
        process.exit(1);
    }
}


(async () => {
    try {
        await pipeline(opts.input, opts.output, opts.op, opts.field, operator, value, opts.format);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
})();
