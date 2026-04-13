const express = require('express');
const router = express.Router();
const {
    getAllFromDatabase,
    getFromDatabaseById,
    addToDatabase,
    updateInstanceInDatabase,
    deleteFromDatabaseById
} = require('./db');

router.get('/', (req, res, next) => {
    res.send(getAllFromDatabase('minions'));
})

router.post('/', (req, res, next) => {
    res.status(201).send(addToDatabase('minions', req.body));
});

router.get('/:minionId', (req, res, next) => {
    const minionId = getFromDatabaseById('minions', req.params.minionId);
    if (minionId) {
        res.send(minionId);
    } else {
        res.status(404).send();
    }
});

router.put('/:minionId', (req, res, next) => {
    const minionId = updateInstanceInDatabase('minions', { ...req.body, id: req.params.minionId });
    if (minionId) {
        res.send(minionId);
    } else {
        res.status(404).send();
    }
});

router.delete('/:minionId', (req, res, next) => {
    const minionId = deleteFromDatabaseById('minions', req.params.minionId);
    if (minionId) {
        res.status(204).send();
    } else {
        res.status(404).send();
    
}});

router.get('/:minionId/work', (req, res, next) => {
    if (!getFromDatabaseById('minions', req.params.minionId)) {
        return res.status(404).send();
    }
    const work = getAllFromDatabase('work').filter(work => work.minionId === req.params.minionId);
    res.send(work);
});

router.post('/:minionId/work', (req, res, next) => {
    const newMinionWork = { ...req.body, minionId: req.params.minionId };
    res.status(201).send(addToDatabase('work', newMinionWork));
});

router.put('/:minionId/work/:workId', (req, res, next) => {
    if (!getFromDatabaseById('work', req.params.workId)) {
        return res.status(404).send();
    }
    if (req.body.minionId !== req.params.minionId) {
        return res.status(400).send();
    }
    res.send(updateInstanceInDatabase('work', req.body));
});

router.delete('/:minionId/work/:workId', (req, res, next) => {
  const deleteWorkById = deleteFromDatabaseById('work', req.params.workId);
  if (deleteWorkById) {
      res.status(204).send();
  } else {
      res.status(404).send();
  }
});

module.exports = router;