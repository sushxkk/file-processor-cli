const fs = require('fs');
const {Transform} = require('stream');

class FilterStream extends Transform {
    constructor(field, operator, value) {
        super({
            writableObjectMode: true,
            readableObjectMode: false
        });
        this.field = field;
        this.operator = operator;
        this.value = value;

        // this.headersWritten = false;
    }

    _transform(row, encoding, callback){
        const cellValue = Number(row[this.field]);

        let keep = false;
        if(this.operator == 'gt') keep = cellValue > this.value;
        if(this.operator == 'eq') keep = cellValue === this.value;
        if(this.operator == 'lt') keep = cellValue < this.value;

        if(keep){
            const values = Object.values(row).join(',') + '\n';
            this.push(values);
        }

        callback();
    }
}

module.exports = FilterStream;

