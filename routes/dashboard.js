var express = require('express');
var router = express.Router();

const db = require('../config/db');


router.get('/', function(req, res) {

    // Check login
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const userId = req.session.user.id;

    // Get filter from URL
    // /dashboard
    // /dashboard?type=income
    // /dashboard?type=expense
    const filter = req.query.type;


    // ==========================================
    // GET TOTAL INCOME AND EXPENSES
    // ==========================================

    const totalsSql = `
        SELECT
            COALESCE(
                SUM(
                    CASE
                        WHEN type = 'income' THEN amount
                        ELSE 0
                    END
                ),
                0
            ) AS totalIncome,

            COALESCE(
                SUM(
                    CASE
                        WHEN type = 'expense' THEN amount
                        ELSE 0
                    END
                ),
                0
            ) AS totalExpenses

        FROM tbl_transactions

        WHERE user_id = ?
    `;


    db.query(totalsSql, [userId], function(err, totals) {

        if (err) {
            console.error(err);
            return res.status(500).send('Database error.');
        }


        const totalIncome = Number(totals[0].totalIncome);

        const totalExpenses = Number(totals[0].totalExpenses);

        const balance = totalIncome - totalExpenses;


        // ==========================================
        // GET RECENT TRANSACTIONS
        // ==========================================

        let transactionsSql = `
            SELECT
                id,
                type,
                amount,
                category,
                description,
                DATE_FORMAT(
                    transaction_date,
                    '%b %d, %Y'
                ) AS transaction_date

            FROM tbl_transactions

            WHERE user_id = ?
        `;


        let queryParams = [userId];


        // ==========================================
        // APPLY FILTER
        // ==========================================

        if (filter === 'income' || filter === 'expense') {

            transactionsSql += `
                AND type = ?
            `;

            queryParams.push(filter);
        }


        // ==========================================
        // ORDER AND LIMIT
        // ==========================================

        transactionsSql += `
            ORDER BY transaction_date DESC, id DESC
            LIMIT 5
        `;


        // ==========================================
        // EXECUTE TRANSACTION QUERY
        // ==========================================

        db.query(
            transactionsSql,
            queryParams,
            function(err, transactions) {

                if (err) {
                    console.error(err);
                    return res.status(500).send('Database error.');
                }


                // ==========================================
                // RENDER DASHBOARD
                // ==========================================

                res.render('dashboard', {

                    user: req.session.user,

                    totalIncome: totalIncome,

                    totalExpenses: totalExpenses,

                    balance: balance,

                    transactions: transactions,

                    filter: filter || 'all'

                });

            }
        );

    });

});


module.exports = router;