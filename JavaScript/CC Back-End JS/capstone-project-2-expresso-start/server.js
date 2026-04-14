const express = require('express');
const app = express();
const apiRouter = require('./api/api');

app.use(express.json());
app.use(express.static(__dirname));
app.use('/api', apiRouter);

module.exports = app;
