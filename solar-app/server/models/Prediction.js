import mongoose from "mongoose";
export default mongoose.model("Prediction", new mongoose.Schema({
  input: Object, result: Object, createdAt: { type: Date, default: Date.now }
}));
