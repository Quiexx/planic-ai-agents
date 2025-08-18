"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDataSource = getDataSource;
const typeorm_1 = require("typeorm");
let dataSource = null;
async function getDataSource() {
    if (dataSource && dataSource.isInitialized)
        return dataSource;
    const url = process.env.DATABASE_URL;
    if (!url)
        throw new Error('DATABASE_URL is not set');
    dataSource = new typeorm_1.DataSource({ type: 'postgres', url, entities: [], synchronize: false, logging: false });
    await dataSource.initialize();
    return dataSource;
}
