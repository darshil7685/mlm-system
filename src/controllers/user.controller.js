const User = require("../models/User");
const AppError = require("../utils/AppError");

const LEVEL_INCOME = [200, 100, 50];

const distributeIncome = async (user) => {
  let current = user.referredBy;

  for (let level = 0; level < 3 && current; level++) {
    const refUser = await User.findById(current);
    if (!refUser) break;

    refUser.wallet += LEVEL_INCOME[level];
    await refUser.save();

    current = refUser.referredBy;
  }
};

exports.upsertUser = async (req, res) => {
  const { name, referralCode, referredByCode } = req.body;

  let referredByUser = null;
  if (referredByCode) {
    referredByUser = await User.findOne({ referralCode: referredByCode });
    if (!referredByUser) throw new AppError("Invalid referral code", 400);
  }

  const user = await User.findOneAndUpdate(
    { referralCode },
    { name, referralCode, referredBy: referredByUser?._id },
    { upsert: true, new: true }
  );

  if (referredByUser) await distributeIncome(user);

  res.json({ success: true, data: user });
};

exports.getUser = async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate("referredBy", "name referralCode");

  if (!user) throw new AppError("User not found", 404);

  res.json({ success: true, data: user });
};

exports.getMyReferrals = async (req, res) => {
  const userId = req.params.id;

  const level1 = await User.find({ referredBy: userId }).select("name referralCode");
  const level2 = await User.find({ referredBy: { $in: level1.map(u => u._id) } }).select("name referralCode");
  const level3 = await User.find({ referredBy: { $in: level2.map(u => u._id) } }).select("name referralCode");

  res.json({
    success: true,
    data: { level1, level2, level3 }
  });
};
