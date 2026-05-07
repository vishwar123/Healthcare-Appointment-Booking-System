const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

function read(name) {
  const f = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(f)) return [];
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

function write(name, data) {
  fs.writeFileSync(path.join(DATA_DIR, `${name}.json`), JSON.stringify(data, null, 2));
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

module.exports = {
  findAll: (col) => read(col),
  findById: (col, id) => read(col).find((x) => x._id === id),
  findOne: (col, filter) => {
    const data = read(col);
    return data.find((item) =>
      Object.keys(filter).every((k) => item[k] === filter[k])
    );
  },
  find: (col, filter = {}) => {
    const data = read(col);
    if (!Object.keys(filter).length) return data;
    return data.filter((item) =>
      Object.keys(filter).every((k) => item[k] === filter[k])
    );
  },
  create: (col, doc) => {
    const data = read(col);
    const newDoc = { _id: genId(), ...doc, createdAt: new Date().toISOString() };
    data.push(newDoc);
    write(col, data);
    return newDoc;
  },
  updateById: (col, id, updates) => {
    const data = read(col);
    const idx = data.findIndex((x) => x._id === id);
    if (idx === -1) return null;
    data[idx] = { ...data[idx], ...updates };
    write(col, data);
    return data[idx];
  },
  deleteById: (col, id) => {
    const data = read(col);
    const idx = data.findIndex((x) => x._id === id);
    if (idx === -1) return false;
    data.splice(idx, 1);
    write(col, data);
    return true;
  },
  deleteWhere: (col, filter) => {
    let data = read(col);
    data = data.filter(
      (item) => !Object.keys(filter).every((k) => item[k] === filter[k])
    );
    write(col, data);
  },
};
