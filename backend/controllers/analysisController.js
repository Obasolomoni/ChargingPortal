import charge from "../models/chargeModels.js";

//Fetch all the Charging, Pending, Collected and Total sessions
export const getDashboardStats = async (req, res) => {
  try {
    const stats = await charge.aggregate([
      {
        $group: {
          _id: null,

          totalSessions: {
            $sum: 1
          },

          chargingCount: {
            $sum: {
              $cond: [
                { $eq: ["$session", "Charging"] },
                1,
                0
              ]
            }
          },

          pendingCount: {
            $sum: {
              $cond: [
                { $eq: ["$session", "Pending"] },
                1,
                0
              ]
            }
          },

          collectedCount: {
            $sum: {
              $cond: [
                { $eq: ["$session", "Collected"] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    res.json(stats[0] || {
      totalSessions: 0,
      chargingCount: 0,
      pendingCount: 0,
      collectedCount: 0
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};

//Display sessions by using search query and request

export const getchargingStats = async (req, res) => {
  try {
   const sessions = await charge.find({
  session: "Collected",
});

console.log("Collected sessions:", sessions.length);

res.status(200).json(sessions);
    res.status(200).json(sessions);
  } catch (err) {
    console.error("Error getting charging stats:", err);

    res.status(500).json({
      message: err.message,
    });
  }
};
