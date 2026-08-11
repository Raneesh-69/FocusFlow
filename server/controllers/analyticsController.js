const Task = require('../models/Task');

// @desc    Get user analytics data
// @route   GET /api/analytics
// @access  Private
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch all user tasks
    const tasks = await Task.find({ user: userId });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const inProgressTasks = totalTasks - completedTasks;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Days of the week in order starting from Monday
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // Map days (0 = Sunday, 1 = Monday ... 6 = Saturday in JS Date) to our index (0 = Mon, 6 = Sun)
    const mapJsDayToMonSun = (jsDay) => {
      return jsDay === 0 ? 6 : jsDay - 1;
    };

    // Calculate daily completed count for current week
    const now = new Date();
    const currentDayJs = now.getDay(); // 0-6
    const currentDayIndex = mapJsDayToMonSun(currentDayJs); // 0-6 (Mon-Sun)

    // Calculate start of current week (Monday 00:00:00)
    const startOfWeek = new Date(now);
    const diffToMon = currentDayIndex;
    startOfWeek.setDate(now.getDate() - diffToMon);
    startOfWeek.setHours(0, 0, 0, 0);

    // Initialize counts for each day
    const weeklyDataMap = dayNames.map((name) => ({
      day: name,
      completed: 0,
      created: 0
    }));

    tasks.forEach((task) => {
      // Check completion timestamp
      const dateToCheck = task.completedAt || (task.completed ? task.updatedAt : null);
      if (task.completed && dateToCheck) {
        const compDate = new Date(dateToCheck);
        if (compDate >= startOfWeek) {
          const compDayIndex = mapJsDayToMonSun(compDate.getDay());
          if (compDayIndex >= 0 && compDayIndex < 7) {
            weeklyDataMap[compDayIndex].completed += 1;
          }
        }
      }

      // Check creation timestamp
      if (task.createdAt) {
        const createDate = new Date(task.createdAt);
        if (createDate >= startOfWeek) {
          const createDayIndex = mapJsDayToMonSun(createDate.getDay());
          if (createDayIndex >= 0 && createDayIndex < 7) {
            weeklyDataMap[createDayIndex].created += 1;
          }
        }
      }
    });

    // Calculate momentum score (combination of completion rate + recent completed tasks)
    const momentumScore = Math.min(
      100,
      Math.round(completionRate * 0.7 + (completedTasks > 0 ? 30 : 0))
    );

    // Category breakdown
    const categoryStats = {
      Development: 0,
      Learning: 0,
      DevOps: 0,
      Personal: 0,
      General: 0
    };

    tasks.forEach((t) => {
      if (categoryStats[t.category] !== undefined) {
        categoryStats[t.category] += 1;
      } else {
        categoryStats.General += 1;
      }
    });

    return res.json({
      totalTasks,
      completedTasks,
      inProgressTasks,
      completionRate,
      momentumScore,
      weekly: weeklyDataMap,
      categoryStats
    });
  } catch (error) {
    console.error('[Analytics Error]', error);
    return res.status(500).json({ message: 'Failed to generate analytics data' });
  }
};

module.exports = {
  getAnalytics
};
