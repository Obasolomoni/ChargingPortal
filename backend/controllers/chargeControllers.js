import * as raidmaker from "raidmaker";
import { randomUUID } from "crypto"

const generator = raidmaker.default.default;
import charge from "../models/chargeModels.js";
import { nowLagos } from "../utils/dateandtime.js"

const deviceID = randomUUID();
// 🔥 PIN generator (NO LIBRARY)
// const generatePin = () => {
//   return Math.floor(100000 + Math.random() * 900000).toString();
// };

// ✅ GET ALL
export const getAllCharge = async (req, res) => {
  try {
    const charges = await charge.find().sort({ _id: -1 });
    res.json(charges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ GET ONE
export const getChargeById = async (req, res) => {
  try {
    const single = await charge.findById(req.params.id);

    if (!single) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json(single);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ CREATE SESSION (MAIN LOGIC)
export const createCharge = async (req, res) => {
  try {
    console.log("Incoming body:", req.body);

    const assignedPin = generator.generate(6, {
      mode: "figs",
      no: 1,
    });

    const { date, time } = nowLagos();

    const { personName, mobileName, description } = req.body;

    if (!personName?.trim() || !mobileName?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Person name, mobile name and device description are required",
      });
    }

    const newSession = new charge({
      ...req.body,
      registrar: req.user?.userName || "Guest",
      sessionPins: assignedPin,
      deviceId: deviceID,
      dateCharged: req.body.session === "Charging" ? date : "",
      timeCharged: req.body.session === "Charging" ? time : "",
    });

    await newSession.save();

    res.status(201).json({
      message: "Session created successfully",
      assignedPin,
      session: newSession,
    });

  } catch (err) {
    console.error("🔥 ERROR:", err);

    res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};

// ✅ UPDATE

export const updateCharge = async (req, res) => {
  try {
    const { session } = req.body;
    const { date, time } = nowLagos();

    const updateData = { session };

    if (session === "Charging") {
      updateData.dateCharged = date;
      updateData.timeCharged = time;
      updateData.dateCollected = "";
      updateData.timeCollected = "";
    }

    if (session === "Pending") {
      updateData.dateCharged = "";
      updateData.timeCharged = "";
      updateData.dateCollected = "";
      updateData.timeCollected = "";
    }

    if (session === "Collected") {
      updateData.dateCollected = date;
      updateData.timeCollected = time;

      // Expire the PIN after collection
      updateData.pinUsed = true;
      updateData.pinUsedAt = new Date();
    }

    const updated = await charge.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        message: "Session not found",
      });
    }

    return res.json({
      message: "Session updated",
      session: updated,
    });

  } catch (err) {
    console.error("UPDATE ERROR:", err);
    return res.status(500).json({
      message: err.message,
    });
  }
};


// ✅ DELETE
export const deleteCharge = async (req, res) => {
  try {
    await charge.findByIdAndDelete(req.params.id);
    res.json({ message: "Session deleted" });
  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};