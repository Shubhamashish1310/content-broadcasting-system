const pool = require('../config/db');

const uploadContent = async ({ title, description, subject, file, uploaded_by, start_time, end_time, rotation_duration }) => {
  if (!title || !subject || !file) {
    throw new Error('Title, subject and file are required');
  }

  const filePath = file.path.replace(/\\/g, '/');

  // Insert content
  const contentResult = await pool.query(
    `INSERT INTO content 
      (title, description, subject, file_url, file_type, file_size, uploaded_by, status, start_time, end_time, rotation_duration)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8, $9, $10)
     RETURNING *`,
    [
      title,
      description || null,
      subject.toLowerCase(),
      filePath,
      file.mimetype,
      file.size,
      uploaded_by,
      start_time || null,
      end_time || null,
      rotation_duration || 5,
    ]
  );

  const content = contentResult.rows[0];

  // Check if slot exists for this subject + teacher
  let slotResult = await pool.query(
    `SELECT id FROM content_slots WHERE subject = $1 AND teacher_id = $2`,
    [subject.toLowerCase(), uploaded_by]
  );

  let slotId;
  if (slotResult.rows.length === 0) {
    // Create new slot
    const newSlot = await pool.query(
      `INSERT INTO content_slots (subject, teacher_id) VALUES ($1, $2) RETURNING id`,
      [subject.toLowerCase(), uploaded_by]
    );
    slotId = newSlot.rows[0].id;
  } else {
    slotId = slotResult.rows[0].id;
  }

  // Get current max rotation_order for this slot
  const orderResult = await pool.query(
    `SELECT COALESCE(MAX(rotation_order), 0) as max_order FROM content_schedule WHERE slot_id = $1`,
    [slotId]
  );
  const nextOrder = orderResult.rows[0].max_order + 1;

  // Insert into content_schedule
  await pool.query(
    `INSERT INTO content_schedule (content_id, slot_id, rotation_order, duration)
     VALUES ($1, $2, $3, $4)`,
    [content.id, slotId, nextOrder, rotation_duration || 5]
  );

  return content;
};

const getMyContent = async (teacher_id) => {
  const result = await pool.query(
    `SELECT * FROM content WHERE uploaded_by = $1 ORDER BY created_at DESC`,
    [teacher_id]
  );
  return result.rows;
};

module.exports = { uploadContent, getMyContent };