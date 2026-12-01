const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Mongodb connected to student_api_db");

    } catch (err) {
        console.error("Failed to connect to mongodb", err.message);
        process.exit(1);
    }
};

module.exports = connectDB;