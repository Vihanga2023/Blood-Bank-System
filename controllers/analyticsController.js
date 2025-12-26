const inventoryModel = require("../models/inventoryModel");
const mongoose = require("mongoose");
//GET BLOOD DATA
const bloodGroupDetailsContoller = async (req, res) => {
    try {
        const bloodGroups = ["O+", "O-", "AB+", "AB-", "A+", "A-", "B+", "B-"];
         const bloodGroupData = [];
         const organisation = req.user.role !== 'admin' ? new mongoose.Types.ObjectId(req.user.userId) : null;
         //get single blood group
    await Promise.all( bloodGroups.map(async (bloodGroup) => {
         //COunt TOTAL IN
        const totalIn = await inventoryModel.aggregate([
            {
            $match: {
              bloodGroup: bloodGroup,
              inventoryType: "in",
              ...(organisation && { organisation }),
              status: "Completed", // Only count approved donations
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$quantity" },
            },
          },
          
        ]);
        //COunt TOTAL OUT
        const totalOut = await inventoryModel.aggregate([
          {
            $match: {
              bloodGroup: bloodGroup,
              inventoryType: "out",
              ...(organisation && { organisation }),
              status: "Completed", // Only count completed distributions
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$quantity" },
            },
          },
        ]);

         //CALCULATE TOTAL
        const availabeBlood = Math.max(0, (totalIn[0]?.total || 0) - (totalOut[0]?.total || 0));

        //PUSH DATA
        bloodGroupData.push({
          bloodGroup,
          totalIn: totalIn[0]?.total || 0,
          totalOut: totalOut[0]?.total || 0,
          availabeBlood,
        });

    }
    )
)
      return res.status(200).send({
      success: true,
      message: "Blood Group Data Fetch Successfully",
      bloodGroupData,
    });
    } catch (error) {
        console.log(error);
        return res.status(500).send({
            success: false,
            message: "Error In Bloodgroup Data Analytics API",
            error,
        });
    }
}

module.exports = { bloodGroupDetailsContoller };