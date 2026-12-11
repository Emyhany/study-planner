
const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  serverPublicKey: `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAlfcZaKn6TNx9PZb2+6Uy
U97OernZTH7u98c3Q/er8edKIzxUd8+HKeb7uFvCVdFysr1FPx9ADNhFD1lhkhWr
FnQxFV9O4K9Rgn1S5OQkt99Q+wrwnY6kGMkZxOmTNXfpZlkbCB0kO9C1jO8ZW5/6
tUpkbjm0pHgM63imMzG+yB30Qj38Xa3MNZmBXSSq9iEmL3vXECt+JyxB9+95KUW7
FTDZjaN3iFgy9O7FmiPBz2nNJElEsrgvFKdsKCBNm++IHzsVPc4vAXyUaAExRlw4
7f9ICXMjWbIcRa08mivDEJ4CzfsSxSE4UHZwh2yS0RxRQq/dtTW81wWShlUCuAkr
3wIDAQAB
-----END PUBLIC KEY-----`
});

module.exports = db;
