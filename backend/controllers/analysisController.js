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
    const search = req.query.search?.trim() || "";

    // Search only by session status
    const matchStage = {};

    if (search) {
      matchStage.session = {
        $regex: `^${search}$`,
        $options: "i",
      };
    }

    const sessions = await charge.aggregate([
      // Filter sessions by status
      {
        $match: matchStage,
      },

      // Return the session information needed by the admin
      {
        $project: {
          _id: 1,
          mobileName: 1,
          personName: 1,
          session: 1,
          registrar: 1,
          createdAt: 1,
        },
      },

      // Show newest sessions first
      {
        $sort: {
          createdAt: -1,
        },
      },
    ]);

    res.status(200).json(sessions);
  } catch (err) {
    console.error("Error getting charging stats:", err);

    res.status(500).json({
      message: err.message,
    });
  }
};
