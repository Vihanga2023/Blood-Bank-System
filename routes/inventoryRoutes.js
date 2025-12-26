const express = require("express");
const authMiddelware = require("../middlewares/authMiddelware");
const { 
  createInventoryController, 
  getInventoryController,
  getDonarsController,
  getHospitalController,
  getOrgnaisationController,
  getOrgnaisationForHospitalController,
  getHospitalsForOrganisationController,
  createBloodRequestController,
  getBloodRequestsHospitalController,
  getBloodRequestsOrganisationController,
  updateBloodRequestStatusController,
  getInventoryHospitalController,
  getRecentInventoryController,
  approveDonorDonationController,
} = require("../controllers/inventoryController");



const router = express.Router();

//routes
// ADD INVENTORY || POST
router.post("/create-inventory", authMiddelware, createInventoryController);

//GET ALL BLOOD RECORDS
router.get("/get-inventory",authMiddelware,getInventoryController);


//GET RECENT BLOOD RECORDS
router.get(
  "/get-recent-inventory",
  authMiddelware,
  getRecentInventoryController
);

//GET HOSPITAL BLOOD RECORDS
router.post(
  "/get-inventory-hospital",
  authMiddelware,
  getInventoryHospitalController
);



//GET DONAR RECORDS
router.get("/get-donars",authMiddelware, getDonarsController);

//GET HOSPITAL RECORDS
router.get("/get-hospitals", authMiddelware, getHospitalController);

//GET organisation RECORDS
router.get("/get-orgnaisation", authMiddelware, getOrgnaisationController);

//GET orgnaisation RECORDS
router.get(
  "/get-orgnaisation-for-hospital",
  authMiddelware,
  getOrgnaisationForHospitalController
);

//GET hospitals for organisation
router.get(
  "/get-hospitals-for-organisation",
  authMiddelware,
  getHospitalsForOrganisationController
);

// CREATE BLOOD REQUEST
router.post(
  "/create-blood-request",
  authMiddelware,
  createBloodRequestController
);

// GET BLOOD REQUESTS FOR HOSPITAL
router.get(
  "/get-blood-requests-hospital",
  authMiddelware,
  getBloodRequestsHospitalController
);

// GET BLOOD REQUESTS FOR ORGANISATION
router.get(
  "/get-blood-requests-organisation",
  authMiddelware,
  getBloodRequestsOrganisationController
);

router.put(
  "/update-blood-request-status",
  authMiddelware,
  updateBloodRequestStatusController
);

// APPROVE DONOR DONATION
router.put(
  "/approve-donor-donation",
  authMiddelware,
  approveDonorDonationController
);

module.exports = router;
