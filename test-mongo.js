const mongoose = require("mongoose");

const uri =
    "mongodb+srv://ncas2527psd2285_db_user:YOUR_NEW_PASSWORD@cluster0.mmn0rvd.mongodb.net/localbiz360?retryWrites=true&w=majority&appName=Cluster0";

mongoose
    .connect(uri)
    .then(() => {
        console.log("✅ Connected");
        process.exit(0);
    })
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });