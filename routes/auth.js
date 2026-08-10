const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');


/*
|--------------------------------------------------------------------------
| Register
|--------------------------------------------------------------------------
*/

//GET Register
router.get('/register', function (req, res) {
    res.render('auth/register');
});


//POST Register

router.post('/register', function (req, res) {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).send('All fields are required!');

    }
    try {
        //check if already exists

        db.query(
            'SELECT id FROM tbl_users WHERE email =? ',
            [email],
            async function (err, results) {
                if (err) {
                    console.log(err);
                    return res.status(500).send('Database Error');
                }

                if (results.length > 0) {

                    return res.status(400).send('Email already Registered!');

                }

                //Hash Password

                const hashedPassword = await bcrypt.hash(password, 10);

                //Insert User

                db.query(
                    'INSERT INTO tbl_users (name,email,password) VALUES (?,?,?)',
                    [name, email, hashedPassword],
                    function (err) {
                        if (err) {
                            console.error(err);
                            return res.status(500).send('Registration Failed!');
                        }
                        res.redirect('/auth/login');
                    }
                );

            }
        );
    } catch (error) {
        console.error(error);
        res.status(500).send('Something went wrong!');
    }

});

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/

// LOGIN PAGE
router.get('/login', function(req, res) {
    res.render('auth/login');
});

router.post('/login', function(req, res) {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send('Email and password are required.');
    }

    db.query(
        'SELECT * FROM tbl_users WHERE email = ?',
        [email],
        async function(err, results) {

            if (err) {
                console.error(err);
                return res.status(500).send('Database error.');
            }

            if (results.length === 0) {
                return res.status(401).send('Invalid email or password.');
            }

            const user = results[0];

            // Compare entered password with hashed password
            const passwordMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!passwordMatch) {
                return res.status(401).send('Invalid email or password.');
            }

            console.log('Login successful!');
            

            req.session.user = {
                id: user.id,
                name: user.name,
                email: user.email
            };

            res.redirect('/dashboard');
        }
    );
});


/*
|--------------------------------------------------------------------------
| LOGOUT
|--------------------------------------------------------------------------
*/

router.get('/logout', function(req, res) {

    req.session.destroy(function(err) {

        if (err) {
            console.error(err);
            return res.status(500).send('Logout failed.');
        }

        res.redirect('/auth/login');
    });

});

module.exports = router;
module.exports = router;