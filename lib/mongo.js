import { MongoClient } from 'mongodb';

const dbName = process.env.DB_NAME || 'dust_db';

let clientPromise = null;

function getClientPromise() {
  if (!clientPromise) {
    const uri = process.env.MONGO_URL;
    if (!uri) {
      throw new Error('MONGO_URL is not defined');
    }
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri);
      global._mongoClientPromise = client.connect();
    }
    clientPromise = global._mongoClientPromise;
  }
  return clientPromise;
}

export async function getDb() {
  const client = await getClientPromise();
  return client.db(dbName);
}
