const pool = require('../config/db');

const getAllContent = async () => {
  const result = await pool.query(
    `SELECT c.*, u.name as teacher_name, u.email as teacher_email
     FROM content c
     JOIN users u ON c.uploaded_by = u.id
     ORDER BY c.created_at DESC`
  );
  return result.rows;
};

const getPendingContent = async () => {
  const result = await pool.query(
    `SELECT c.*, u.name as teacher_name, u.email as teacher_email
     FROM content c
     JOIN users u ON c.uploaded_by = u.id
     WHERE c.status = 'pending'
     ORDER BY c.created_at DESC`
  );
  return result.rows;
};

const approveContent = async (content_id, principal_id) => {
  const exists = await pool.query('SELECT id, status FROM content WHERE id = $1', [content_id]);
  if (exists.rows.length === 0) throw new Error('Content not found');
  if (exists.rows[0].status === 'approved') throw new Error('Content already approved');

  const result = await pool.query(
    `UPDATE content
     SET status = 'approved', approved_by = $1, approved_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [principal_id, content_id]
  );
  return result.rows[0];
};

const rejectContent = async (content_id, principal_id, rejection_reason) => {
  if (!rejection_reason) throw new Error('Rejection reason is required');

  const exists = await pool.query('SELECT id, status FROM content WHERE id = $1', [content_id]);
  if (exists.rows.length === 0) throw new Error('Content not found');
  if (exists.rows[0].status === 'rejected') throw new Error('Content already rejected');

  const result = await pool.query(
    `UPDATE content
     SET status = 'rejected', rejection_reason = $1, approved_by = $2, approved_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [rejection_reason, principal_id, content_id]
  );
  return result.rows[0];
};

module.exports = { getAllContent, getPendingContent, approveContent, rejectContent };