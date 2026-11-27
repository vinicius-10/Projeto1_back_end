const express = require('express');
const path = require('node:path');
const routes = require('./routes');

const app = express();

app.use(express.json());

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'public'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use(routes);

module.exports = app;
