/**
 * Dilshan Bedi & Heather Marquardt
 * Section: CSE 154 AA, Quinton Pharr
 *
 * This document creates the APIs used in the js files
 * Creates APIs for getting all items/searching for an item, getting a single item's info,
 * Getting a user's transaction history, Login, Signup, and Buying an item
 */

'use strict';

const express = require('express');
const app = express();

const sqlite3 = require('sqlite3');
const sqlite = require('sqlite');

const INVALID_PARAM_ERROR = 400;
const SERVER_ERROR = 500;
const SERVER_ERROR_MSG = 'An error occurred on the server. Try again later.';
const PORTNUM = 8000;

const multer = require("multer");

app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(multer().none());

// Get all items + search
app.get("/products", async (req, res) => {
  let search = req.query.search;
  if (search) {
    try {
      search = "%" + search + "%";
      const query = "SELECT productid FROM products WHERE name LIKE ?";
      let db = await getDBConnection();
      let queryResults = await db.all(query, search);
      await db.close();
      res.json(queryResults);
    } catch (err) {
      handleServerError(res);
    }

  } else {
    try {
      const query = "SELECT * FROM products";
      let db = await getDBConnection();
      let queryResults = await db.all(query);
      await db.close();
      res.json(queryResults);
    } catch (err) {
      handleServerError(res);
    }
  }
});

// Get Info on a single item based on id
app.get("/item/:id", async (req, res) => {
  let id = req.params.id;
  if (id) {
    try {
      const query = "SELECT * FROM products WHERE productid = ?";
      let db = await getDBConnection();
      let queryResults = await db.all(query, id);
      await db.close();
      res.json(queryResults);
    } catch (err) {
      handleServerError(res);
    }
  } else {
    res.type("text").status(INVALID_PARAM_ERROR)
      .send("Missing parameter");
  }
});

// Get all transactions based on user id
app.get("/transactions/:user", async (req, res) => {
  let user = req.params.user;
  if (user) {
    try {
      const query = "SELECT * FROM orders WHERE userid = ?";
      let db = await getDBConnection();
      let queryResults = await db.all(query, user);
      await db.close();
      res.json(queryResults);
    } catch (err) {
      handleServerError(res);
    }
  } else {
    res.type("text").status(INVALID_PARAM_ERROR)
      .send("Missing parameter");
  }
});

// Allows the user to login if username and password are correct
app.post("/login", async (req, res) => {
  res.type("text");
  let username = req.body.username;
  let password = req.body.password;
  if (username && password) {
    try {
      const query = "SELECT * FROM users WHERE username = ?";
      let db = await getDBConnection();
      let queryResults = await db.all(query, username);
      await db.close();
      if (queryResults.length === 0) {
        res.status(INVALID_PARAM_ERROR).send("Account does not exist");
      } else if (password === queryResults[0]["password"]) {
        res.send(queryResults[0]["userid"] + "");
      } else {
        res.status(INVALID_PARAM_ERROR).send("Incorrect Password"); // Could cause an error
      }
    } catch (err) {
      handleServerError(res);
    }
  } else {
    res.status(INVALID_PARAM_ERROR).send("Missing required parameters");
  }
});

// For Buying an item
app.post("/buy", async (req, res) => {
  res.type("text");
  let order = req.body.order;
  let userid = req.body.userid;
  let total = req.body.total;
  let id = req.body.id;
  if (order && userid && total && id) {
    userid = parseInt(userid);
    total = Number(total);
    try {
      let cart = JSON.parse(order);
      let db = await getDBConnection();
      for (let item of cart) {
        const subtractQuery = "UPDATE products SET quantity = quantity - ? WHERE productid = ?";
        await db.run(subtractQuery, item["quantity"], item["productid"]);
      }
      const query = "INSERT INTO orders (orderid, [order], userid, total)" +
      " VALUES (?, ?, ?, ?)";
      await db.run(query, id, order, userid, total);
      await db.close();
      res.send("Changes made successfully!");
    } catch (err) {
      handleServerError(res);
    }
  } else {
    res.status(INVALID_PARAM_ERROR).send("Missing required parameters");
  }
});

// Sign up for account
app.post("/signup", async (req, res) => { // Too many lines
  res.type("text");
  let username = req.body.username;
  let password = req.body.password;
  let email = req.body.email;
  let emailExists = false;
  let userExists = false;
  if (username && password && email) {
    try {
      let query = "SELECT * FROM users";
      let db = await getDBConnection();
      let queryResults = await db.all(query);
      await db.close();
      for (let user of queryResults) {
        if (username === user["username"]) {
          userExists = true;
        } else if (email === user["email"]) {
          emailExists = true;
        }
      }
      let vars = [username, password, email];
      shortenSignup(res, userExists, emailExists, vars);
    } catch (err) {
      handleServerError(res);
    }
  } else {
    res.status(INVALID_PARAM_ERROR).send("Missing required parameters");
  }
});

/**
 * Shortens the signup endpoint
 * Gives response based on the user input
 * @param {object} res The response object
 * @param {boolean} userExists Whether the user already exists
 * @param {boolean} emailExists Whether the email is already in use
 * @param {Array} vars variables for the query
 */
async function shortenSignup(res, userExists, emailExists, vars) {
  if (userExists) {
    res.status(INVALID_PARAM_ERROR).send("Account already exists");
  } else if (emailExists) {
    res.status(INVALID_PARAM_ERROR).send("Email already in use");
  } else {
    let db = await getDBConnection();
    let query = "INSERT INTO users (username, password, email)" +
    " VALUES (?, ?, ?)";
    await db.run(query, vars[0], vars[1], vars[2]);
    await db.close();
    res.send("Account created successfully!");
  }
}

/**
 * Establishes a database connection to a database and returns the database object.
 * Any errors that occur during connection should be caught in the function
 * that calls this one.
 * @returns {Object} - The database object for the connection.
 */
async function getDBConnection() {
  const db = await sqlite.open({
    filename: 'data.db',
    driver: sqlite3.Database
  });
  return db;
}

/**
 * Handles the server errors by sending a message to the provided response
 * Used in all endpoints
 * @param {Response} res to send the status to
 */
function handleServerError(res) {
  res.type("text")
    .status(SERVER_ERROR)
    .send(SERVER_ERROR_MSG);
}

app.use(express.static('public'));
const PORT = process.env.PORT || PORTNUM;
app.listen(PORT);