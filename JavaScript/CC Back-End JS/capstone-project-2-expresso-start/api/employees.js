const express = require('express');
const employeesRouter = express.Router();
const sqlite3 = require('sqlite3');
const db = new sqlite3.Database(process.env.TEST_DATABASE || './database.sqlite');

employeesRouter.get('/', (req, res, next) => {
    db.all("SELECT * FROM Employee WHERE Employee.is_current_employee = 1", (err, employees) => {
        if (err) {
            next(err);
        } else {
            res.status(200).json({ employees: employees });
        }
    });
});

employeesRouter.post('/', (req, res, next) => {
    const name = req.body.employee.name;
    const position = req.body.employee.position;
    const wage = req.body.employee.wage;

    if (!name || !position || !wage) {
        return res.status(400).send();
    }

    const sql = 'INSERT INTO Employee (name, position, wage, is_current_employee) VALUES ($name, $position, $wage, 1)';
    const values = {
        $name: name,
        $position: position,
        $wage: wage
    };

    db.run(sql, values, function(err) {
        if(err) {
            next(err)
        } else {
        db.get(`SELECT * FROM Employee WHERE Employee.id = ${this.lastID}`,
 (error, employee) => {
  res.status(201).json({employee: employee});
 });
        }
    });
})

employeesRouter.param('employeeId', (req, res, next, employeeId) => {
    const sql = 'SELECT * FROM Employee WHERE Employee.id = $employeeId';
    const values = {$employeeId: employeeId};
    db.get(sql, values, (error, employee) => {
        if (error) {
            next(error)
        } else if (employee) {
            req.employee = employee;
            next();
        } else {
            res.status(404).send()
        }
    })
});

employeesRouter.get('/:employeeId', (req, res, next) => {
    res.status(200).json({employee: req.employee});
} )

employeesRouter.put('/:employeeId', (req, res, next) => {
    const name = req.body.employee.name;
    const position = req.body.employee.position;
    const wage = req.body.employee.wage;

    if (!name || !position || !wage) {
        return res.status(400).send();
    }

    const sql = 'UPDATE Employee SET name = $name, position = $position, wage = $wage WHERE Employee.id = $employeeId';
    const values = {
        $name: name,
        $position: position,
        $wage: wage,
        $employeeId: req.params.employeeId
    };

    db.run(sql, values, function(error) {
        if(error) {
            next(error)
        } else {
        db.get(`SELECT * FROM Employee WHERE Employee.id = ${req.params.employeeId}`,
    (error, employee) => {
          res.status(200).json({employee: employee});
        });
        }
    });
});

employeesRouter.delete('/:employeeId', (req, res, next) => {
    const sql = 'UPDATE Employee SET is_current_employee = 0 WHERE Employee.id = $employeeId';
    const values = {$employeeId: req.params.employeeId};
    db.run(sql, values, function(error) {
        if(error) {
            next(error)
        } else {
            db.get(`SELECT * FROM Employee WHERE Employee.id = ${req.params.employeeId}`, (error, employee) => {
                    res.status(200).json({employee: employee});
            });
        }
    });
});

employeesRouter.get('/:employeeId/timesheets', (req, res, next) => {
    db.all('SELECT * FROM Timesheet WHERE Timesheet.employee_id = $employeeId', { $employeeId: req.params.employeeId }, (err, timesheets) => {
        if (err) {
            next(err);
        } else {
            res.status(200).json({ timesheets: timesheets });
        }
    });
});

employeesRouter.post('/:employeeId/timesheets', (req, res, next) => {
    const hours = req.body.timesheet.hours;
    const date = req.body.timesheet.date;
    const rate = req.body.timesheet.rate;

    if (!hours || !date || !rate) {
        return res.status(400).send();
    }

    const sql = 'INSERT INTO Timesheet (hours, date, rate, employee_id) VALUES ($hours, $date, $rate, $employeeId)';
    const values = {
        $hours: hours,
        $date: date,
        $rate: rate,
        $employeeId: req.params.employeeId
    };

    db.run(sql, values, function(error) {
        if(error) {
            next(error)
        } else {
            db.get(`SELECT * FROM Timesheet WHERE Timesheet.id = ${this.lastID}`, (error, timesheet) => {
                res.status(201).json({timesheet: timesheet});
            });
        }
    });
});

employeesRouter.param('timesheetId', (req, res, next, timesheetId) => {
    db.get('SELECT * FROM Timesheet WHERE Timesheet.id = $timesheetId', { $timesheetId: timesheetId }, (err, timesheet) => {
        if (err) {
            next(err);
        } else if (timesheet) {
            next();
        } else {
            res.status(404).send();
        }
    });
});

employeesRouter.put('/:employeeId/timesheets/:timesheetId', (req, res, next) => {
    const hours = req.body.timesheet.hours;
    const date = req.body.timesheet.date;
    const rate = req.body.timesheet.rate;

    if (!hours || !date || !rate) {
        return res.status(400).send();
    }

    const sql = 'UPDATE Timesheet SET hours = $hours, date = $date, rate = $rate WHERE Timesheet.id = $timesheetId';
    const values = {
        $hours: hours,
        $date: date,
        $rate: rate,
        $timesheetId: req.params.timesheetId
    };

    db.run(sql, values, function(error) {
        if(error) {
            next(error)
        } else {
            db.get(`SELECT * FROM Timesheet WHERE Timesheet.id = ${req.params.timesheetId}`, (error, timesheet) => {
                res.status(200).json({timesheet: timesheet});
            });
        }
    });
});

employeesRouter.delete('/:employeeId/timesheets/:timesheetId', (req, res, next) => {
    const sql = 'DELETE FROM Timesheet WHERE Timesheet.id = $timesheetId';
    const values = {$timesheetId: req.params.timesheetId};
    db.run(sql, values, (error) => {
        if(error) {
            next(error)
        } else {
            res.status(204).send();
        }
    });
});

module.exports = employeesRouter
