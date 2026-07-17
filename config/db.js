const mongoose = require('mongoose');

const connectDB = async () =>{

        try{

                const conn = await mongoose.connect(process.env.MONGO_URI,{
                   // useNewUrlParse : true,
                    //useUnifiedTopology : true,
                });
            console.log(`MONGO DB CONNECTED : ${conn.connection.host}`);

        }catch(error){
                console.error(`MONGO DB ERROR : ${error.message}`);
                process.exit(1);
        }
};

module.exports = connectDB;