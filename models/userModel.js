const mongoose =require("mongoose");

const userSchema= new mongoose.Schema({
    role:{
        type:String,
        require:[true,"role is required"],
        enum:["admin","organisation","donar","hospital"]
    },

    name:{
        type:String,
        required:function(){
            if(this.role =="user" || this.role =="admin"){
            return true
        }
     return false
    }
    },
    
    organisationName:{
        type:String,
        required:function(){
            if(this.role ==="organisation"){
            return true
        }
     return false
    }
    },

    hospitalName:{
        type:String,
        required:function(){
            if(this.role ==="hospital"){
            return true
        }
     return false
    }
    },


    email:{
        type:String,
        require:[true,"email is required"],
        unique:true
    },
    password:{
        type:String,
        require:[true,"password is required"]
    },
    website:{
        type:String
    },
    address:{
        type:String,
        require:[true,"address is required"]
    },
    phone:{
        type:String,
        require:[true,"phone number is required"]
    },
    bloodGroup:{
        type:String,
        enum:["O+", "O-", "AB+", "AB-", "A+", "A-", "B+", "B-"]
    },
    nic:{
        type:String
    },
    gender:{
        type:String,
        enum:["Male", "Female", "Other"]
    },
    age:{
        type:Number
    },
    dob:{
        type:Date
    },
    lastDonationDate:{
        type:Date
    },
    weight:{
        type:Number
    },
    medicalConditions:{
        type:String
    },
    status:{
        type:String,
        enum:["Active", "Inactive"],
        default:"Active"
    }
},{timestamps:true});

module.exports =mongoose.model("users",userSchema);