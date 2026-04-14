const express = require('express');
const menusRouter = express.Router();
const sqlite3 = require('sqlite3');
const db = new sqlite3.Database(process.env.TEST_DATABASE || './database.sqlite');

menusRouter.get('/', (req, res, next) => {
    db.all('SELECT * FROM Menu', (err, menus) => {
        if (err) { next(err); } else { res.status(200).json({ menus: menus }); }
    });
});

menusRouter.post('/', (req, res, next) => {
    const title = req.body.menu.title;
    if (!title) { return res.status(400).send(); }
    db.run('INSERT INTO Menu (title) VALUES ($title)', { $title: title }, function(err) {
        if (err) { next(err); } else {
            db.get(`SELECT * FROM Menu WHERE Menu.id = ${this.lastID}`, (err, menu) => {
                res.status(201).json({ menu: menu });
            });
        }
    });
});

menusRouter.param('menuId', (req, res, next, menuId) => {
    db.get('SELECT * FROM Menu WHERE Menu.id = $menuId', { $menuId: menuId }, (err, menu) => {
        if (err) { next(err); }
        else if (menu) { req.menu = menu; next(); }
        else { res.status(404).send(); }
    });
});

menusRouter.get('/:menuId', (req, res, next) => {
    res.status(200).json({ menu: req.menu });
});

menusRouter.put('/:menuId', (req, res, next) => {
    const title = req.body.menu.title;
    if (!title) { return res.status(400).send(); }
    db.run('UPDATE Menu SET title = $title WHERE Menu.id = $menuId',
        { $title: title, $menuId: req.params.menuId },
        function(err) {
            if (err) { next(err); } else {
                db.get(`SELECT * FROM Menu WHERE Menu.id = ${req.params.menuId}`, (err, menu) => {
                    res.status(200).json({ menu: menu });
                });
            }
        }
    );
});

menusRouter.delete('/:menuId', (req, res, next) => {
    db.all('SELECT * FROM MenuItem WHERE MenuItem.menu_id = $menuId', { $menuId: req.params.menuId }, (err, items) => {
        if (err) { return next(err); }
        if (items.length > 0) { return res.status(400).send(); }
        db.run('DELETE FROM Menu WHERE Menu.id = $menuId', { $menuId: req.params.menuId }, (err) => {
            if (err) { next(err); } else { res.status(204).send(); }
        });
    });
});

menusRouter.get('/:menuId/menu-items', (req, res, next) => {
    db.all('SELECT * FROM MenuItem WHERE MenuItem.menu_id = $menuId', { $menuId: req.params.menuId }, (err, menuItems) => {
        if (err) { next(err); } else { res.status(200).json({ menuItems: menuItems }); }
    });
});

menusRouter.post('/:menuId/menu-items', (req, res, next) => {
    const { name, description, inventory, price } = req.body.menuItem;
    if (!name || !inventory || !price) { return res.status(400).send(); }
    db.run(
        'INSERT INTO MenuItem (name, description, inventory, price, menu_id) VALUES ($name, $description, $inventory, $price, $menuId)',
        { $name: name, $description: description, $inventory: inventory, $price: price, $menuId: req.params.menuId },
        function(err) {
            if (err) { next(err); } else {
                db.get(`SELECT * FROM MenuItem WHERE MenuItem.id = ${this.lastID}`, (err, menuItem) => {
                    res.status(201).json({ menuItem: menuItem });
                });
            }
        }
    );
});

menusRouter.param('menuItemId', (req, res, next, menuItemId) => {
    db.get('SELECT * FROM MenuItem WHERE MenuItem.id = $menuItemId', { $menuItemId: menuItemId }, (err, menuItem) => {
        if (err) { next(err); }
        else if (menuItem) { req.menuItem = menuItem; next(); }
        else { res.status(404).send(); }
    });
});

menusRouter.put('/:menuId/menu-items/:menuItemId', (req, res, next) => {
    const { name, description, inventory, price } = req.body.menuItem;
    if (!name || !inventory || !price) { return res.status(400).send(); }
    db.run(
        'UPDATE MenuItem SET name = $name, description = $description, inventory = $inventory, price = $price WHERE MenuItem.id = $menuItemId',
        { $name: name, $description: description, $inventory: inventory, $price: price, $menuItemId: req.params.menuItemId },
        function(err) {
            if (err) { next(err); } else {
                db.get(`SELECT * FROM MenuItem WHERE MenuItem.id = ${req.params.menuItemId}`, (err, menuItem) => {
                    res.status(200).json({ menuItem: menuItem });
                });
            }
        }
    );
});

menusRouter.delete('/:menuId/menu-items/:menuItemId', (req, res, next) => {
    db.run('DELETE FROM MenuItem WHERE MenuItem.id = $menuItemId', { $menuItemId: req.params.menuItemId }, (err) => {
        if (err) { next(err); } else { res.status(204).send(); }
    });
});

module.exports = menusRouter;
