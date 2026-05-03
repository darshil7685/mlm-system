const router = require("express").Router();
const asyncHandler = require("../middleware/asyncHandler");
const controller = require("../controllers/user.controller");

router.post("/upsert", asyncHandler(controller.upsertUser));
router.get("/:id", asyncHandler(controller.getUser));
router.get("/:id/referrals", asyncHandler(controller.getMyReferrals));

module.exports = router;
