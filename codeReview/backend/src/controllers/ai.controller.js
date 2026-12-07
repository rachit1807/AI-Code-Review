const reviewService = require("../services/review.service");

const MAX_CODE_LENGTH = 100_000;

module.exports.getReview = function getReview(req, res) {
  const code = req.body?.code;

  if (typeof code !== "string" || !code.trim()) {
    return res.status(400).json({ message: "Code is required." });
  }

  if (code.length > MAX_CODE_LENGTH) {
    return res.status(413).json({
      message: `Code must be smaller than ${MAX_CODE_LENGTH.toLocaleString()} characters.`,
    });
  }

  const result = reviewService(code, req.body?.language, req.body?.mode);
  return res.status(200).json(result);
};
