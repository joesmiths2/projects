const express = require('express');
const issuesRouter = express.Router({ mergeParams: true });
const sqlite3 = require('sqlite3');
const db = new sqlite3.Database(process.env.TEST_DATABASE || './database.sqlite');

issuesRouter.get('/', (req, res, next) => {
    db.all(
        'SELECT * FROM Issue WHERE Issue.series_id = $seriesId',
        { $seriesId: req.params.seriesId },
        (err, issues) => {
            if (err) {
                next(err);
            } else {
                res.status(200).json({ issues: issues });
            }
        }
    );
});

issuesRouter.post('/', (req, res, next) => {
    const { name, issueNumber, publicationDate, artistId } = req.body.issue;

    if (!name || !issueNumber || !publicationDate || !artistId) {
        return res.status(400).send();
    }

    db.run(
        'INSERT INTO Issue (name, issue_number, publication_date, artist_id, series_id) VALUES ($name, $issueNumber, $publicationDate, $artistId, $seriesId)',
        { $name: name, $issueNumber: issueNumber, $publicationDate: publicationDate, $artistId: artistId, $seriesId: req.params.seriesId },
        function(err) {
            if (err) {
                next(err);
            } else {
                db.get(`SELECT * FROM Issue WHERE Issue.id = ${this.lastID}`, (err, issue) => {
                    res.status(201).json({ issue: issue });
                });
            }
        }
    );
});

issuesRouter.param('issueId', (req, res, next, issueId) => {
    db.get('SELECT * FROM Issue WHERE Issue.id = $issueId', { $issueId: issueId }, (err, issue) => {
        if (err) {
            next(err);
        } else if (issue) {
            next();
        } else {
            res.status(404).send();
        }
    });
})

issuesRouter.put('/:issueId', (req, res, next) => {
    const { name, issueNumber, publicationDate, artistId } = req.body.issue;

    if (!name || !issueNumber || !publicationDate || !artistId) {
        return res.status(400).send();
    }

    db.run(
        'UPDATE Issue SET name = $name, issue_number = $issueNumber, publication_date = $publicationDate, artist_id = $artistId WHERE Issue.id = $issueId',
        { $name: name, $issueNumber: issueNumber, $publicationDate: publicationDate, $artistId: artistId, $issueId: req.params.issueId },
        function(err) {
            if (err) {
                next(err);
            } else {
                db.get(`SELECT * FROM Issue WHERE Issue.id = ${req.params.issueId}`, (err, issue) => {
                    res.status(200).json({ issue: issue });
                });
            }
        }
    );
});

issuesRouter.delete('/:issueId', (req, res, next) => {
    db.run('DELETE FROM Issue WHERE Issue.id = $issueId', { $issueId: req.params.issueId }, (err) => {
        if (err) {
            next(err);
        } else {
            res.status(204).send();
        }
    });
});

module.exports = issuesRouter;
