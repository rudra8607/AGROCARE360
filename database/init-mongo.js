// Initializes application database user
// Runs automatically on first container start

const dbName = 'agrocare360_db';
const appUser = 'agro_app';
const appPass = 'agro_app_pass';

// Switch to target DB
db = db.getSiblingDB(dbName);

// Create app user with readWrite role (if not exists)
db.createUser({
  user: appUser,
  pwd: appPass,
  roles: [
    { role: 'readWrite', db: dbName }
  ]
});

// Create a marker collection
if (!db.getCollectionNames().includes('init_marker')) {
  db.createCollection('init_marker');
}
