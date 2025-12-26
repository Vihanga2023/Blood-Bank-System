const mongoose=require("mongoose");
const colors =require("colors");

const connectDB =async() =>{
    try{
        await mongoose.connect(process.env.MONGO_URL);
        console.log(`Connected To Mongodb Database ${mongoose.connection.host}`.bgCyan.white);
    }catch(error){
        console.log(`Mongodb Database Error ${error.message}`.bgRed.white);
        if (process.env.NODE_ENV === 'production'){
            process.exit(1);
        } else {
            console.log('Development mode: continuing without DB connection.'.yellow);
        }
        }
};

module.exports = connectDB;