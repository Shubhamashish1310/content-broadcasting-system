const pool = require('../config/db');

const getLiveContent = async (teacherId) => {
  const now = new Date();

  // Get all approved content for this teacher
  // that is within the active time window
  const result = await pool.query(
    `SELECT * FROM content
     WHERE uploaded_by = $1
       AND status = 'approved'
       AND start_time IS NOT NULL
       AND end_time IS NOT NULL
       AND start_time <= $2
       AND end_time >= $2
     ORDER BY subject, created_at ASC`,
    [teacherId, now]
  );

  const contents = result.rows;

  // Edge case: no active content
  if (contents.length === 0) {
    return null;
  }

  // Group content by subject
  const subjectMap = {};
  for (const content of contents) {
    if (!subjectMap[content.subject]) {
      subjectMap[content.subject] = [];
    }
    subjectMap[content.subject].push(content);
  }

  // For each subject, determine which content is currently active
  // based on rotation logic
  const activeContent = [];

  for (const subject in subjectMap) {
    const items = subjectMap[subject];
    const active = getActiveContentForSubject(items, now);
    if (active) activeContent.push(active);
  }

  if (activeContent.length === 0) return null;

  return activeContent;
};

// Core scheduling/rotation logic
const getActiveContentForSubject = (items, now) => {
  if (items.length === 0) return null;
  if (items.length === 1) return items[0];

  // Use the earliest start_time of all items in this subject
  // as the "anchor" point for rotation
  const anchor = new Date(
    Math.min(...items.map((i) => new Date(i.start_time).getTime()))
  );

  // Calculate total cycle duration (sum of all rotation durations)
  const totalCycleDuration = items.reduce((sum, item) => {
    return sum + (item.rotation_duration || 5);
  }, 0);

  // How many minutes have passed since anchor
  const elapsedMinutes = (now - anchor) / (1000 * 60);

  // Where are we in the current cycle
  const positionInCycle = elapsedMinutes % totalCycleDuration;

  // Find which content slot we are in
  let cumulative = 0;
  for (const item of items) {
    cumulative += item.rotation_duration || 5;
    if (positionInCycle < cumulative) {
      return item;
    }
  }

  // Fallback to last item
  return items[items.length - 1];
};

module.exports = { getLiveContent };