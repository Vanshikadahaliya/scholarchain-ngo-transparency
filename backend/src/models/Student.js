const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    studentId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    program: { type: String },
    documents: [
      {
        name: String,
        url: String
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);

