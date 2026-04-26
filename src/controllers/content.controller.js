const pool = require('../config/db');
const contentService = require('../services/content.service');
const uploadContent = async (req, res) => {
  try {
    console.log('Body:', req.body);      // debug
    console.log('File:', req.file);      // debug

    const { title, description, subject, start_time, end_time, rotation_duration } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ success: false, message: 'Title and subject are required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File is required' });
    }

    const content = await contentService.uploadContent({
      title,
      description,
      subject,
      file: req.file,
      uploaded_by: req.user.id,
      start_time,
      end_time,
      rotation_duration,
    });

    res.status(201).json({ success: true, message: 'Content uploaded successfully', data: content });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const getMyContent = async (teacher_id) => {
  const result = await pool.query(
    `SELECT * FROM content WHERE uploaded_by = $1 ORDER BY created_at DESC`,
    [teacher_id]
  );
  return result.rows;
};

module.exports = { uploadContent, getMyContent };