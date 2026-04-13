const express = require('express');
const router = express.Router();
const {
    getAllFromDatabase,
    getFromDatabaseById,
    addToDatabase,
    updateInstanceInDatabase,
    deleteFromDatabaseById
} = require('./db');
const checkMillionDollarIdea = require('./checkMillionDollarIdea');

router.get('/', (req, res, next) => {
    res.send(getAllFromDatabase('ideas'));
});

router.post('/', checkMillionDollarIdea, (req, res, next) => {
    res.status(201).send(addToDatabase('ideas', req.body));
});

router.get('/:ideaId', (req, res, next) => {
    const ideaId = getFromDatabaseById('ideas', req.params.ideaId);
    if (ideaId) {
        res.send(ideaId);
    } else {
        res.status(404).send();
    }
});

router.put('/:ideaId', (req, res, next) => {
    if (!getFromDatabaseById('ideas', req.params.ideaId)) {
        return res.status(404).send();
    }
    next();
}, checkMillionDollarIdea, (req, res) => {
    res.send(updateInstanceInDatabase('ideas', req.body));
});

router.delete('/:ideaId', (req, res, next) => {
    const ideaId = deleteFromDatabaseById('ideas', req.params.ideaId);
    if (ideaId) {
        res.status(204).send();
    } else {
        res.status(404).send();
    }
});

module.exports = router;