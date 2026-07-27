import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

console.log(uri);

const client = new MongoClient(uri);

try {
    await client.connect();
    console.log("Connected");
} catch (e) {
    console.error(e);
}