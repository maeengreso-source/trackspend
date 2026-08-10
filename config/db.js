const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user:'root',
    password:'',
    database:'trackspend_db'
});

db.connect((err)=> {
    if(err) {
        console.error('Mysql connection failed!', err.message);

        return;
    }
    console.log('Mysql connected successfully!!');
});

module.exports = db;