const { Transform } = require('stream');

class ObjectToJson extends Transform {
    constructor() {
        super({
            writableObjectMode: true,
            readableObjectMode: false
        });
        this._first = true;
        this._objects = [];
    }

    _transform(object, encoding, callback) {
        this._objects.push(object);
        callback();
    }

    _flush(callback) {
        this.push(JSON.stringify(this._objects, null, 2));
        callback();
    }
}

class ObjectToCsv extends Transform {
    constructor() {
        super({
            writableObjectMode: true,
            readableObjectMode: false
        });
        this._headerWritten = false;
    }

    _transform(object, encoding, callback) {
        const keys = Object.keys(object);

        if (!this._headerWritten) {
            this.push(keys.join(',') + '\n');
            this._headerWritten = true;
        }

        const row = keys.map(k => {
            const val = String(object[k]);
            // quote fields that contain commas, quotes, or newlines
            return /[",\n]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val;
        }).join(',');

        this.push(row + '\n');
        callback();
    }
}

class JsonToObject extends Transform {
    constructor() {
        super({
            writableObjectMode: false,  // receives raw strings
            readableObjectMode: true    // pushes out JS objects
        });
        this._chunks = [];
    }

    _transform(chunk, encoding, callback) {
        this._chunks.push(chunk);
        callback();
    }

    _flush(callback) {
        try {
            const raw = this._chunks.join('');
            const objects = JSON.parse(raw);
            if (!Array.isArray(objects)) {
                return callback(new Error('Input JSON must be an array of objects'));
            }
            for (const obj of objects) {
                this.push(obj);
            }
            callback();
        } catch (err) {
            callback(err);
        }
    }
}

module.exports = { ObjectToJson, ObjectToCsv, JsonToObject };