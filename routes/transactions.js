var express = require('express');
var router = express.Router();

const db = require('../config/db');

/*
|--------------------------------------------------------------------------
| ADD TRANSACTION PAGE
|--------------------------------------------------------------------------
*/

router.get('/add', function(req, res) {

    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    res.render('transactions/add', {
        user: req.session.user
    });
});

/*
|--------------------------------------------------------------------------
| SAVE TRANSACTION
|--------------------------------------------------------------------------
*/

router.post('/add', function(req, res) {

    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const {
        type,
        amount,
        category,
        description,
        transaction_date
    } = req.body;

    if (!type || !amount || !category || !transaction_date) {
        return res.status(400).send('Please fill in all required fields.');
    }

    const userId = req.session.user.id;

    const sql = `
        INSERT INTO tbl_transactions
        (user_id, type, amount, category, description, transaction_date)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            userId,
            type,
            amount,
            category,
            description || null,
            transaction_date
        ],
        function(err) {

            if (err) {
                console.error(err);
                return res.status(500).send('Failed to save transaction.');
            }

            res.redirect('/dashboard');
        }
    );
});

router.get('/edit/:id', function(req, res) {

    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const userId = req.session.user.id;
    const transactionId = req.params.id;

    const sql = `
        SELECT *
        FROM tbl_transactions
        WHERE id = ? AND user_id = ?
    `;

    db.query(sql, [transactionId, userId], function(err, results) {

        if (err) {
            console.error(err);
            return res.status(500).send('Database error.');
        }

        if (results.length === 0) {
            return res.status(404).send('Transaction not found.');
        }

        res.render('transactions/edit', {
            transaction: results[0]
        });
    });
});

router.post('/edit/:id', function(req, res) {

    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const userId = req.session.user.id;
    const transactionId = req.params.id;

    const {
        type,
        amount,
        category,
        description,
        transaction_date
    } = req.body;

    const sql = `
        UPDATE tbl_transactions
        SET
            type = ?,
            amount = ?,
            category = ?,
            description = ?,
            transaction_date = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            type,
            amount,
            category,
            description || null,
            transaction_date,
            transactionId,
            userId
        ],
        function(err) {

            if (err) {
                console.error(err);
                return res.status(500).send('Update failed.');
            }

            res.redirect('/dashboard');
        }
    );
});

router.post('/delete/:id', function(req, res) {

    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const userId = req.session.user.id;
    const transactionId = req.params.id;

    const sql = `
        DELETE FROM tbl_transactions
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [transactionId, userId],
        function(err) {

            if (err) {
                console.error(err);
                return res.status(500).send('Delete failed.');
            }

            res.redirect('/dashboard');
        }
    );
});


module.exports = router;