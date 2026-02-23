const mongoose = require('mongoose');
const uri = "mongodb+srv://dileenarinu_db_user:jYpDdBQMsoXvo40l@cluster0.jc4yyvx.mongodb.net/eventhub_db?appName=Cluster0";

mongoose.connect(uri)
    .then(() => {
        console.log("SUCCESS: Connected to MongoDB");
        process.exit(0);
    })
    .catch(err => {
        console.error("FAILURE: Could not connect to MongoDB", err);
        process.exit(1);
    });
