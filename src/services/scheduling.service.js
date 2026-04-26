const pool = require('../config/db');

const getLiveContent = async (teacherId, subject) => {
  const now = new Date();

  let query = `
    SELECT * FROM content
    WHERE uploaded_by = $1
      AND status = 'approved'
      AND start_time IS NOT NULL
      AND end_time IS NOT NULL
      AND start_time <= $2
      AND end_time >= $2
  `;
  const params = [teacherId, now];

  // subject filter
  if (subject) {
    query += ` AND subject = $3`;
    params.push(subject.toLowerCase());
  }

  query += ` ORDER BY subject, created_at ASC`;

  const result = await pool.query(query, params);
  const contents = result.rows;

  if (contents.length === 0) return null;

  // Group by subject
  const subjectMap = {};
  for (const content of contents) {
    if (!subjectMap[content.subject]) {
      subjectMap[content.subject] = [];
    }
    subjectMap[content.subject].push(content);
  }

  // Get active content per subject
  const activeContent = [];
  for (const subject in subjectMap) {
    const active = getActiveContentForSubject(subjectMap[subject], now);
    if (active) activeContent.push(active);
  }

  if (activeContent.length === 0) return null;
  return activeContent;
};

const getActiveContentForSubject = (items, now) => {
  if (items.length === 0) return null;
  if (items.length === 1) return items[0];

  const anchor = new Date(
    Math.min(...items.map((i) => new Date(i.start_time).getTime()))
  );

  const totalCycleDuration = items.reduce((sum, item) => {
    return sum + (item.rotation_duration || 5);
  }, 0);

  const elapsedMinutes = (now - anchor) / (1000 * 60);
  const positionInCycle = elapsedMinutes % totalCycleDuration;

  let cumulative = 0;
  for (const item of items) {
    cumulative += item.rotation_duration || 5;
    if (positionInCycle < cumulative) {
      return item;
    }
  }

  return items[items.length - 1];
};

module.exports = { getLiveContent };