const express = require('express');
const path = require('node:path');
const session = require('express-session');
const routes = require('./routes');

const app = express();

app.use(express.json());

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'public'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use(session({
  secret: process.env.SECRET_KEY,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 // 1 hora
  }
}));

app.use(routes);

module.exports = app;
