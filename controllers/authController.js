const userModel = require("../models/userModel");
const bcrypt = require( "bcryptjs");
const jwt =require("jsonwebtoken");

const registerController = async (req,res) =>{
    try{
        const exisitingUser =await userModel.findOne({email:req.body.email});

        //validation
        if(exisitingUser){
            return res.status(200).send({
                    success:false,
                    message:"User Is Already  exists",
            });
        }
        const salt =await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password,salt);
        req.body.password =hashedPassword;
        //rest data
        const user =new userModel(req.body);
        await user.save();
        return res.status(201).send({
            success:true,
            message:"User Registerd Successfully",
            user,
            
        });

        
    }catch(error)
    {
        console.log(error);
        res.status(500).send({
            success:false,
            message:"Error In Register API",
            error
        });
    }
};

//login call back
const loginController = async (req, res) => {
    try {
      const { email, password, role } = req.body;
  
      const user = await userModel.findOne({ email });
      if (!user) {
        return res.status(404).send({
          success: false,
          message: "User not found",
        });
      }
  
      if (user.role !== role) {
        return res.status(403).send({
          success: false,
          message: "Role doesn't match",
        });
      }
  
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).send({
          success: false,
          message: "Invalid password",
        });
      }
  
      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
        expiresIn: "1d",
      });
  
      res.status(200).send({
        success: true,
        message: "Login successful",
        token,
        user,
      });
    } catch (error) {
      console.log("Login error:", error);
      res.status(500).send({
        success: false,
        message: "Error in login API",
        error,
      });
    }
  };
  
//GET CURRENT USER
const currentUserController = async (req, res) => {
    try {
        const user = await userModel.findOne({ _id: req.user.userId }).select("-password");
        return res.status(200).send({
            success: true,
            message: "User Fetched Successfully",
            user
        });
    } catch (error) {
        console.log(error);
        return res.status(500).send({
            success: false,
            message: "Unable to get current user",
            error
        });
    }
};

//UPDATE PROFILE
const updateProfileController = async (req, res) => {
    try {
        const user = await userModel.findOneAndUpdate(
            { _id: req.user.userId },
            req.body,
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).send({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).send({
            success: true,
            message: "Profile updated successfully",
            user
        });
    } catch (error) {
        console.log(error);
        return res.status(500).send({
            success: false,
            message: "Error updating profile",
            error
        });
    }
};

 
module.exports = {registerController,loginController,currentUserController,updateProfileController};

