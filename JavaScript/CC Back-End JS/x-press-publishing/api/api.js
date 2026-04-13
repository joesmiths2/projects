const express = require('express');
const apiRouter = express.Router();
const apiArtistsRouter = require('./artists');
const seriesRouter = require('./series');


apiRouter.use('/artists', apiArtistsRouter);
apiRouter.use('/series', seriesRouter);


module.exports = apiRouter;