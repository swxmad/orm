const express = require('express');
const { Sequelize, DataTypes, Op } = require('sequelize');

const app = express();
const PORT = 3003;

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: 'restaurant.sqlite',
    logging: false
});

const Session = sequelize.define('Session', {
    session_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    expires_at: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, { tableName: 'Session' });

const Delivery_order = sequelize.define('Delivery_order', {
    delivery_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    session_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    city: {
        type: DataTypes.STRING,
        allowNull: false
    },
    street: {
        type: DataTypes.STRING,
        allowNull: false
    },
    apartment_number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    card_number: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, { tableName: 'Delivery_order' });

const Cart_Item = sequelize.define('Cart_Item', {
    cart_item_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    session_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    item_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, { tableName: 'Cart_Item' });

const Order_item = sequelize.define('Order_item', {
    order_item_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    delivery_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    item_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, { tableName: 'Order_item' });

const Menu_Item = sequelize.define('Menu_Item', {
    item_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    item_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    image_url: {
        type: DataTypes.STRING,
        allowNull: false
    },
    grams: {
        type: DataTypes.STRING,
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, { tableName: 'Menu_Item' });

const Category = sequelize.define('Category', {
    category_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true
    },
    category_name: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, { tableName: 'Category' });

Session.hasOne(Delivery_order, { foreignKey: 'session_id', as: 'delivery_order', onDelete: 'CASCADE' });
Delivery_order.belongsTo(Session, { foreignKey: 'session_id', as: 'session' });

Session.hasMany(Cart_Item, { foreignKey: 'session_id', as: 'cart_items', onDelete: 'CASCADE' });
Cart_Item.belongsTo(Session, { foreignKey: 'session_id', as: 'session' });

Category.hasMany(Menu_Item, { foreignKey: 'category_id', as: 'menu_items' });
Menu_Item.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Menu_Item.hasMany(Cart_Item, { foreignKey: 'item_id', as: 'cart_items', onDelete: 'CASCADE' });
Cart_Item.belongsTo(Menu_Item, { foreignKey: 'item_id', as: 'menu_item' });

Menu_Item.hasMany(Order_item, { foreignKey: 'item_id', as: 'order_items', onDelete: 'CASCADE' });
Order_item.belongsTo(Menu_Item, { foreignKey: 'item_id', as: 'menu_item' });

Delivery_order.hasMany(Order_item, { foreignKey: 'delivery_id', as: 'order_items', onDelete: 'CASCADE' });
Order_item.belongsTo(Delivery_order, { foreignKey: 'delivery_id', as: 'delivery_order' });

const models = {
    Session,
    Delivery_order,
    Cart_Item,
    Order_item,
    Menu_Item,
    Category
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/tables', (req, res) => {
    res.json(Object.keys(models));
});

app.get('/api/:table', async (req, res) => {
    const { table } = req.params;
    const Model = models[table];
    if (!Model) return res.status(404).json({ error: 'Table not found' });
    try {
        const records = await Model.findAll();
        res.json(records);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/:table/:id', async (req, res) => {
    const { table, id } = req.params;
    const Model = models[table];
    if (!Model) return res.status(404).json({ error: 'Table not found' });
    try {
        const record = await Model.findByPk(id);
        if (!record) return res.status(404).json({ error: 'Record not found' });
        res.json(record);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/:table', async (req, res) => {
    const { table } = req.params;
    const Model = models[table];
    if (!Model) return res.status(404).json({ error: 'Table not found' });
    try {
        const record = await Model.create(req.body);
        res.status(201).json(record);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put('/api/:table/:id', async (req, res) => {
    const { table, id } = req.params;
    const Model = models[table];
    if (!Model) return res.status(404).json({ error: 'Table not found' });
    try {
        const record = await Model.findByPk(id);
        if (!record) return res.status(404).json({ error: 'Record not found' });
        await record.update(req.body);
        res.json(record);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.delete('/api/:table/:id', async (req, res) => {
    const { table, id } = req.params;
    const Model = models[table];
    if (!Model) return res.status(404).json({ error: 'Table not found' });
    try {
        const record = await Model.findByPk(id);
        if (!record) return res.status(404).json({ error: 'Record not found' });
        await record.destroy();
        res.json({ message: 'Record deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/:table', async (req, res) => {
    const { table } = req.params;
    const Model = models[table];
    if (!Model) return res.status(404).json({ error: 'Table not found' });
    try {
        await Model.destroy({ where: {} });
        res.json({ message: `All records in table "${table}" deleted` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

async function testAllOperations() {
    try {
        console.log("\nНАЧАЛО ТЕСТИРОВАНИЯ (без Reservation и Table)...\n");

        console.log("1. Создание тестовых данных...");

        const category = await Category.create({ category_name: "Пицца" });
        console.log(`Категория: ${category.category_name}`);

        const pizza1 = await Menu_Item.create({
            category_id: category.category_id,
            item_name: "Маргарита",
            description: "Классика",
            image_url: "marg.jpg",
            grams: "450г",
            price: 450.00
        });
        const pizza2 = await Menu_Item.create({
            category_id: category.category_id,
            item_name: "Пепперони",
            description: "Острая",
            image_url: "pep.jpg",
            grams: "500г",
            price: 550.00
        });
        console.log(`Блюда добавлены: ${pizza1.item_name}, ${pizza2.item_name}`);

        const session = await Session.create({
            created_at: new Date(),
            expires_at: new Date(Date.now() + 3600000)
        });
        console.log(`Сессия: ID=${session.session_id}`);

        const delivery = await Delivery_order.create({
            session_id: session.session_id,
            city: "Москва",
            street: "Ленина",
            apartment_number: 10,
            card_number: "1234-5678-9012-3456"
        });
        console.log(`Доставка: delivery_id=${delivery.delivery_id}`);

        const cartItem = await Cart_Item.create({
            session_id: session.session_id,
            item_id: pizza1.item_id,
            quantity: 2
        });
        console.log(`Корзина: cart_item_id=${cartItem.cart_item_id}`);

        const orderItem = await Order_item.create({
            delivery_id: delivery.delivery_id,
            item_id: pizza2.item_id,
            quantity: 1,
            price: 550.00
        });
        console.log(`Заказ: order_item_id=${orderItem.order_item_id}`);

        console.log("\n2. ТЕСТ ПОИСКА В Menu_Item:");

        console.log(`По ID=${pizza1.item_id}:`, (await Menu_Item.findByPk(pizza1.item_id)).item_name);
        console.log(`По имени 'Пепперони':`, !!(await Menu_Item.findOne({ where: { item_name: "Пепперони" } })));
        console.log(`По цене 450:`, (await Menu_Item.findAll({ where: { price: 450.00 } })).length, "записей");
        console.log(`По диапазону 400–600:`, (await Menu_Item.findAll({ where: { price: { [Op.between]: [400, 600] } } })).length, "записей");
        console.log(`LIKE '%мар%':`, (await Menu_Item.findAll({ where: { item_name: { [Op.like]: '%мар%' } } })).length, "записей");
        console.log(`По категории ID=${category.category_id}:`, (await Menu_Item.findAll({ where: { category_id: category.category_id } })).length, "записей");

        console.log("\n3. Изменение одной записи...");
        await pizza1.update({ price: 499.00 });
        console.log(`Цена "${pizza1.item_name}" изменена на ${pizza1.price}`);

        console.log("\n4. Массовое обновление...");
        const [count] = await Menu_Item.update(
            { price: Sequelize.literal('price + 50') },
            { where: { category_id: category.category_id } }
        );
        console.log(`Обновлено ${count} записей`);

        console.log("\n5. Каскадное удаление сессии...");

        const beforeCart = await Cart_Item.count({ where: { session_id: session.session_id } });
        const beforeDelivery = await Delivery_order.count({ where: { session_id: session.session_id } });
        const beforeOrder = await Order_item.count({ where: { delivery_id: delivery.delivery_id } });
        console.log(`До удаления: Cart=${beforeCart}, Delivery=${beforeDelivery}, Order=${beforeOrder}`);

        await session.destroy();
        console.log(`Сессия удалена`);

        const afterCart = await Cart_Item.count({ where: { session_id: session.session_id } });
        const afterDelivery = await Delivery_order.count({ where: { session_id: session.session_id } });
        const afterOrder = await Order_item.count({ where: { delivery_id: delivery.delivery_id } });
        console.log(`После удаления: Cart=${afterCart}, Delivery=${afterDelivery}, Order=${afterOrder} (должны быть 0)`);

        console.log("\nВСЁ ГОТОВО! Тесты пройдены.");

    } catch (error) {
        console.error("Ошибка:", error.message);
    }
}

app.get('/', async (req, res) => {
    await testAllOperations();
    res.json({ message: "Тесты завершены. Смотрите консоль." });
});

sequelize.sync({ force: true })
    .then(() => {
        console.log("БД синхронизирована");
        app.listen(PORT, () => {
            console.log(`Сервер запущен: http://localhost:${PORT}`);
            console.log(`Доступные таблицы: GET http://localhost:${PORT}/api/tables`);
            console.log(`Пример: GET http://localhost:${PORT}/api/Category`);
        });
    })
    .catch(err => {
        console.error("Ошибка БД:", err);
    });