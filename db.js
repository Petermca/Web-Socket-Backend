import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: 'db-mysql-dev-do-user-6606510-0.a.db.ondigitalocean.com',
  user: 'doadmin',
  password: 'oq4vjjc9y26k3rm2',
  database: 'walaridev29',
});
