const pool = require('../config/db');

const uploadContent = async ({ title, description, subject, file, uploaded_by, start_time, end_time, rotation_duration }) => {
  if (!title || !subject || !file) {
    throw new Error('Title, subject and file are required');
  }
 const filePath = file.path.replace(/\\/g, '/');
  const result = await pool.query(
    `INSERT INTO content 
      (title, description, subject, file_url, file_type, file_size, uploaded_by, status, start_time, end_time, rotation_duration)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8, $9, $10)
     RETURNING *`,
    [
      title,
      description || null,
      subject.toLowerCase(),
      file.path,
      file.mimetype,
      file.size,
      uploaded_by,
      start_time || null,
      end_time || null,
      rotation_duration || 5,
    ]
  );

  return result.rows[0];
};

const getMyContent = async (teacher_id) => {
  const result = await pool.query(
    `SELECT * FROM content WHERE uploaded_by = $1 ORDER BY created_at DESC`,
    [teacher_id]
  );
  return result.rows;
};

module.exports = { uploadContent, getMyContent };