
const userModel = require("../models/userModel");
const inventoryModel = require("../models/inventoryModel"); // ✅ import added
const bloodRequestModel = require("../models/bloodRequestModel");
const mongoose  = require("mongoose");

// CREATE INVENTORY
const createInventoryController = async (req, res) => {
  try {
    console.log('createInventoryController req.body:', req.body);
    const { email, inventoryType } = req.body;

    // Validate user by email
    const user = await userModel.findOne({ email });
    if (!user) {
      throw new Error("User not found");
    }

    // if (inventoryType === "in" && user.role !== "donar") {
    //   throw new Error("Not a donor account");
    // }

    // if (inventoryType === "out" && user.role !== "hospital") {
    //   throw new Error("Not a hospital account");
    // }

    // Organisation is sent in req.body

    if (req.body.inventoryType === "in") {
      req.body.donar = user._id;
      req.body.status = "Pending"; // Donor donations need approval
    }

    if (req.body.inventoryType == "out") {
      const requestedBloodGroup = req.body.bloodGroup;
      const requestedQuantityOfBlood = req.body.quantity;
      const organisation = new mongoose.Types.ObjectId(req.body.organisation);
      // Calculate Blood Quantity
      const totalInOfRequestedBlood = await inventoryModel.aggregate([
        {
          $match: {
            organisation,
            inventoryType: "in",
            bloodGroup: requestedBloodGroup,
            status: "Completed",
          },
        },
        {
          $group: {
            _id: "$bloodGroup",
            total: { $sum: "$quantity" },
          },
        },
      ]);
      const totalIn = totalInOfRequestedBlood[0]?.total || 0;
       //calculate OUT Blood Quanitity
       const totalOutOfRequestedBloodGroup = await inventoryModel.aggregate([
        {
          $match: {
            organisation,
            inventoryType: "out",
            bloodGroup: requestedBloodGroup,
            status: "Completed", // Only count completed distributions
          },
        },
        {
          $group: {
            _id: "$bloodGroup",
            total: { $sum: "$quantity" },
          },
        },
      ]);
      const totalOut = totalOutOfRequestedBloodGroup[0]?.total || 0;

      //in & Out Calc
      const availableQuanityOfBloodGroup = totalIn - totalOut;
      //quantity validation
      if (requestedQuantityOfBlood > availableQuanityOfBloodGroup) {
        throw new Error("Blood count is not enough");
      }
      req.body.hospital = user?._id;
    }else {
      req.body.donar = user?._id;
    }

    // Save inventory record
    const inventory = new inventoryModel(req.body);
    await inventory.save();

    return res.status(201).send({
      success: true,
      message: "New blood record added",
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      success: false,
      message: "Error in Create Inventory API",
      error: error.message,
    });
  }
};

//GET ALL BLOOD RECORDS
const getInventoryController = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'organisation') {
      query.organisation = req.user.userId;
    } else if (req.user.role === 'donar') {
      query.donar = req.user.userId;
    } else if (req.user.role === 'hospital') {
      query.hospital = req.user.userId;
    }
    
    const inventory = await inventoryModel.find(query)
    .populate("donar")
    .populate("hospital")
    .populate("organisation")
    .sort({createdAt: -1});

    if (inventory.length === 0) {
      return res.status(200).send({
        success: true,
        message: "No records found in inventory.",
        inventory: [],
      });
    }

    return res.status(200).send({
      success: true,
      message: "get all records successfully.",
      inventory,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In Get All Inventory",
      error: error.message,
    });
  }
};

// GET Hospital BLOOD RECORS
const getInventoryHospitalController = async (req, res) => {
  try {
    const inventory = await inventoryModel
      .find(req.body.filters)
      .populate("donar")
      .populate("hospital")
      .populate("organisation")
      .sort({ createdAt: -1 });
    return res.status(200).send({
      success: true,
      messaage: "get hospital comsumer records successfully",
      inventory,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In Get consumer Inventory",
      error,
    });
  }
};

// GET BLOOD RECORD OF 3
const getRecentInventoryController = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { organisation: req.user.userId };
    const inventory = await inventoryModel
      .find(query)
      .limit(3)
      .sort({ createdAt: -1 });
    return res.status(200).send({
      success: true,
      message: "recent Invenotry Data",
      inventory,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In Recent Inventory API",
      error,
    });
  }
}

// GET DONAR REOCRDS
const getDonarsController = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.userId);
    let donars;

    if (user.role === 'organisation') {
      // For organisation, get donors who've interacted with this organisation
      const donorIds = await inventoryModel.distinct("donar", { organisation: req.user.userId });
      donars = await userModel.find({ _id: { $in: donorIds } });
    } else if (user.role === 'hospital') {
      // For hospital, get donors from organisations that have donated to this hospital
      const orgIds = await inventoryModel.distinct("organisation", { hospital: req.user.userId });
      const donorIds = await inventoryModel.distinct("donar", { organisation: { $in: orgIds } });
      donars = await userModel.find({ _id: { $in: donorIds } });
    } else {
      // For other roles, get their donors (fallback)
      const donorIds = await inventoryModel.distinct("donar", { organisation: req.user.userId });
      donars = await userModel.find({ _id: { $in: donorIds } });
    }

    return res.status(200).send({
      success: true,
      message: "Donar Record Fetched Successfully",
      donars,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Donar records",
      error,
    });
  }
};

const getHospitalController = async (req, res) => {
   try {
    const organisation = req.user.userId;
    //GET HOSPITAL ID
    const hospitalId = await inventoryModel.distinct("hospital", {
      organisation,
    });
    //FIND HOSPITAL
    const hospitals = await userModel.find({
      _id: { $in: hospitalId },
    });
    return res.status(200).send({
      success: true,
      message: "Hospitals Data Fetched Successfully",
      hospitals,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In get Hospital API",
      error,
    });
  }
};

// GET ORG PROFILES
const getOrgnaisationController = async (req, res) => {
  try {
    // Check user role
    const user = await userModel.findById(req.user.userId);

    let organisations;
    if (user.role === 'donar') {
      // For donors, return all organizations with distance suggestion
      organisations = await userModel.find({ role: "organisation" });

      // Simple distance suggestion based on address matching
      const donorAddress = user.address ? user.address.toLowerCase() : '';
      const donorAddressWords = donorAddress.split(/\s+/).filter(word => word.length > 2);

      organisations = organisations.map(org => {
        const orgAddress = org.address ? org.address.toLowerCase() : '';
        const orgAddressWords = orgAddress.split(/\s+/).filter(word => word.length > 2);

        // Calculate similarity score based on common words
        const commonWords = donorAddressWords.filter(word =>
          orgAddressWords.some(orgWord => orgWord.includes(word) || word.includes(orgWord))
        );

        const similarityScore = commonWords.length / Math.max(donorAddressWords.length, 1);
        const distance = similarityScore > 0.3 ? 'Near' : similarityScore > 0.1 ? 'Moderate' : 'Far';

        return {
          ...org.toObject(),
          distance,
          similarityScore
        };
      });

      // Sort by similarity score (nearest first)
      organisations.sort((a, b) => b.similarityScore - a.similarityScore);

    } else if (user.role === 'hospital') {
      // For hospital, return all registered organizations
      organisations = await userModel.find({ role: "organisation" });
    } else {
      // For other roles, return organizations they've interacted with
      const donar = req.user.userId;
      const orgId = await inventoryModel.distinct("organisation", { donar });
      organisations = await userModel.find({
        _id: { $in: orgId },
      });
    }

    return res.status(200).send({
      success: true,
      message: "Org Data Fetched Successfully",
      organisations,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In ORG API",
      error,
    });
  }
};

// GET ORG for Hospital
const getOrgnaisationForHospitalController = async (req, res) => {
  try {
    // For hospitals, return all registered organizations
    const organisations = await userModel.find({ role: "organisation" });
    return res.status(200).send({
      success: true,
      message: "Hospital Org Data Fetched Successfully",
      organisations,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In Hospital ORG API",
      error,
    });
  }
};

// GET Hospitals for Organisation
const getHospitalsForOrganisationController = async (req, res) => {
  try {
    const organisation = req.user.userId;
    const hospitalId = await inventoryModel.distinct("hospital", { organisation });
    //find hospitals
    const hospitals = await userModel.find({
      _id: { $in: hospitalId },
    });
    return res.status(200).send({
      success: true,
      message: "Organisation Hospitals Data Fetched Successfully",
      organisations: hospitals, // keeping the key as organisations for compatibility
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In Organisation Hospitals API",
      error,
    });
  }
};

// CREATE BLOOD REQUEST
const createBloodRequestController = async (req, res) => {
  try {
    console.log('createBloodRequestController req.body:', req.body);
    const { organisation, bloodGroup, quantity } = req.body;
    const hospital = req.user.userId;

    const bloodRequest = new bloodRequestModel({
      hospital,
      organisation,
      bloodGroup,
      quantity
    });

    await bloodRequest.save();

    return res.status(201).send({
      success: true,
      message: "Blood request created successfully",
      bloodRequest
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Create Blood Request API",
      error: error.message
    });
  }
};

// GET BLOOD REQUESTS FOR HOSPITAL
const getBloodRequestsHospitalController = async (req, res) => {
  try {
    const hospital = req.user.userId;
    console.log('Fetching blood requests for hospital:', hospital);
    
    const bloodRequests = await bloodRequestModel.find({ hospital })
      .populate('organisation', 'organisationName email phone')
      .sort({ createdAt: -1 });
    
    console.log('Found blood requests:', bloodRequests.length);
    
    return res.status(200).send({
      success: true,
      message: "Hospital blood requests fetched successfully",
      bloodRequests
    });
  } catch (error) {
    console.log('Error in getBloodRequestsHospitalController:', error);
    return res.status(500).send({
      success: false,
      message: "Error in Get Hospital Blood Requests API",
      error: error.message
    });
  }
};

// GET BLOOD REQUESTS FOR ORGANISATION
const getBloodRequestsOrganisationController = async (req, res) => {
  try {
    const organisation = req.user.userId;
    console.log('Fetching blood requests for organisation:', organisation);
    
    const bloodRequests = await bloodRequestModel.find({ organisation })
      .populate('hospital', 'hospitalName email phone')
      .sort({ createdAt: -1 });
    
    console.log('Found blood requests:', bloodRequests.length);

    // Add available stock for each blood group
    const bloodGroups = [...new Set(bloodRequests.map(req => req.bloodGroup))];
    const stockMap = {};

    for (const bloodGroup of bloodGroups) {
      const totalIn = await inventoryModel.aggregate([
        {
          $match: {
            organisation,
            inventoryType: "in",
            bloodGroup,
            status: "Completed",
          },
        },
        {
          $group: {
            _id: "$bloodGroup",
            total: { $sum: "$quantity" },
          },
        },
      ]);

      const totalOut = await inventoryModel.aggregate([
        {
          $match: {
            organisation,
            inventoryType: "out",
            bloodGroup,
            status: "Completed",
          },
        },
        {
          $group: {
            _id: "$bloodGroup",
            total: { $sum: "$quantity" },
          },
        },
      ]);

      const availableML = (totalIn[0]?.total || 0) - (totalOut[0]?.total || 0);
      stockMap[bloodGroup] = availableML;
    }

    // Add available to each request
    const requestsWithStock = bloodRequests.map(req => ({
      ...req.toObject(),
      availableML: stockMap[req.bloodGroup] || 0
    }));

    return res.status(200).send({
      success: true,
      message: "Organisation blood requests fetched successfully",
      bloodRequests: requestsWithStock
    });
  } catch (error) {
    console.log('Error in getBloodRequestsOrganisationController:', error);
    return res.status(500).send({
      success: false,
      message: "Error in Get Organisation Blood Requests API",
      error: error.message
    });
  }
};

// UPDATE BLOOD REQUEST STATUS
const updateBloodRequestStatusController = async (req, res) => {
  try {
    console.log('updateBloodRequestStatusController req.body:', req.body);
    const { id, status } = req.body;
    const organisation = req.user.userId;

    // First, get the blood request to check quantity and blood group
    const bloodRequest = await bloodRequestModel.findOne({ _id: id, organisation });
    if (!bloodRequest) {
      return res.status(404).send({
        success: false,
        message: "Blood request not found"
      });
    }

    // If approving, check available blood
    if (status === 'approved') {
      const requestedML = bloodRequest.quantity * 450; // Convert units to ML
      const bloodGroup = bloodRequest.bloodGroup;

      // Calculate available blood
      const totalIn = await inventoryModel.aggregate([
        {
          $match: {
            organisation: new mongoose.Types.ObjectId(organisation),
            inventoryType: "in",
            bloodGroup,
            status: "Completed",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$quantity" },
          },
        },
      ]);
      const totalOut = await inventoryModel.aggregate([
        {
          $match: {
            organisation: new mongoose.Types.ObjectId(organisation),
            inventoryType: "out",
            bloodGroup,
            status: "Completed",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$quantity" },
          },
        },
      ]);
      const available = (totalIn[0]?.total || 0) - (totalOut[0]?.total || 0);

      if (requestedML > available) {
        return res.status(400).send({
          success: false,
          message: "Blood count is not enough"
        });
      }

      // Create inventory record for the distribution
      const inventory = new inventoryModel({
        organisation: new mongoose.Types.ObjectId(organisation),
        hospital: bloodRequest.hospital,
        bloodGroup,
        quantity: requestedML, // Store in ML
        inventoryType: "out",
        email: "", // Optional
        status: "Completed", // Approved distribution
      });

      await inventory.save();
    }

    // Update the status
    const updatedRequest = await bloodRequestModel.findOneAndUpdate(
      { _id: id, organisation },
      { status },
      { new: true }
    ).populate('hospital', 'hospitalName email');

    return res.status(200).send({
      success: true,
      message: "Blood request status updated successfully",
      bloodRequest: updatedRequest
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Update Blood Request Status API",
      error
    });
  }
};

// APPROVE DONOR DONATION
const approveDonorDonationController = async (req, res) => {
  try {
    console.log('approveDonorDonationController req.body:', req.body);
    const { id } = req.body; // inventory id
    const organisation = req.user.userId;
    console.log('Approving donation:', id, 'for org:', organisation);

    // Find the inventory record
    const inventory = await inventoryModel.findOne({ _id: id, organisation, inventoryType: "in" });
    console.log('Found inventory:', inventory);
    
    if (!inventory) {
      return res.status(404).send({
        success: false,
        message: "Donor donation not found"
      });
    }

    if (inventory.status !== "Pending") {
      console.log('Status is not Pending:', inventory.status);
      // Temporarily allow approving any status for testing
      // return res.status(400).send({
      //   success: false,
      //   message: "Donation is not pending approval"
      // });
    }

    // Update status to Completed
    inventory.status = "Completed";
    await inventory.save();

    return res.status(200).send({
      success: true,
      message: "Donor donation approved successfully",
      inventory
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error in Approve Donor Donation API",
      error
    });
  }
};


module.exports = { 
  createInventoryController 
  ,getInventoryController
  ,getDonarsController
  ,getHospitalController
  ,getOrgnaisationController
  ,getOrgnaisationForHospitalController
  ,getHospitalsForOrganisationController
  ,createBloodRequestController
  ,getBloodRequestsHospitalController
  ,getBloodRequestsOrganisationController
  ,updateBloodRequestStatusController
  ,approveDonorDonationController
  ,getInventoryHospitalController
  ,getRecentInventoryController,
};