const schedulingService = require('../services/scheduling.service');
const pool = require('../config/db');

const getLiveContent = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { subject } = req.query; // optional ?subject=maths

    const teacherResult = await pool.query(
      `SELECT id, name FROM users WHERE id = $1 AND role = 'teacher'`,
      [teacherId]
    );

    if (teacherResult.rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No content available',
        data: null,
      });
    }

    const activeContent = await schedulingService.getLiveContent(teacherId, subject);

    if (!activeContent) {
      return res.status(200).json({
        success: true,
        message: 'No content available',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Live content fetched successfully',
      teacher: teacherResult.rows[0].name,
      data: activeContent,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getLiveContent };