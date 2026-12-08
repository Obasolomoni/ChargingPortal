import mongoose from "mongoose";

const chargeSchema = new mongoose.Schema({
  personName: { type: String, required: true },
  mobileName: { type: String, required: true },
  userNumber: { type: String, required: true },
  slotName: { type: String, required: true },
  description: { type: String, required: true, trim: true },
  session: { type: String, required: true },
  deviceId: {type: String, required:true, unique:true},

  dateCharged: { type: String, default: "" },
  timeCharged: { type: String, default: "" },

  dateCollected: { type: String, default: "" },
  timeCollected: { type: String, default: "" },

  registrar: { type: String, required: true },

  sessionPins: { type: String, required: true, unique: true },

  pinUsed: { type: Boolean, default: false},
  
  pinUsedAt: { type: Date, default: null},
});

export default mongoose.model("charge", chargeSchema);
