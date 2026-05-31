const db = require('../config/db');


const STEPS = [
  'code_freeze',
  'unit_tests',
  'db_migration',
  'smoke_tests',
  'security_scan',
  'release_notes',
  'prod_deploy',
  'post_verification'
];


const calculateStatus = (completedSteps) => {
  const count = completedSteps.length;
  if (count === 0) return 'planned';
  if (count >= STEPS.length) return 'done';
  return 'ongoing';
};


const parseCompletedSteps = (stepsField) => {
  if (!stepsField) return [];
  if (Array.isArray(stepsField)) return stepsField;
  if (typeof stepsField === 'string') {
    try {
      return JSON.parse(stepsField);
    } catch (e) {
      return [];
    }
  }
  return [];
};


exports.getAllReleases = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM releases ORDER BY date DESC');


    const releases = rows.map(row => {
      const completedSteps = parseCompletedSteps(row.completed_steps);
      return {
        id: row.id,
        name: row.name,
        date: row.date,
        additional_info: row.additional_info,
        completed_steps: completedSteps,
        status: calculateStatus(completedSteps),
        created_at: row.created_at
      };
    });

    res.json(releases);
  } catch (error) {
    console.error('Error fetching releases:', error);
    res.status(500).json({ error: 'Failed to fetch releases' });
  }
};


exports.getReleaseById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM releases WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Release not found' });
    }

    const row = rows[0];
    const completedSteps = parseCompletedSteps(row.completed_steps);

    res.json({
      id: row.id,
      name: row.name,
      date: row.date,
      additional_info: row.additional_info,
      completed_steps: completedSteps,
      status: calculateStatus(completedSteps),
      created_at: row.created_at
    });
  } catch (error) {
    console.error('Error fetching release:', error);
    res.status(500).json({ error: 'Failed to fetch release' });
  }
};


exports.createRelease = async (req, res) => {
  try {
    const { name, date, additional_info } = req.body;


    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Name is mandatory and must be text.' });
    }
    if (!date) {
      return res.status(400).json({ error: 'Date is mandatory.' });
    }


    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format.' });
    }

    const completed_steps = [];
    const completedStepsJson = JSON.stringify(completed_steps);

    const [result] = await db.query(
      'INSERT INTO releases (name, date, additional_info, completed_steps) VALUES (?, ?, ?, ?)',
      [name.trim(), parsedDate, additional_info || null, completedStepsJson]
    );

    const newId = result.insertId;

    res.status(201).json({
      id: newId,
      name: name.trim(),
      date: parsedDate,
      additional_info: additional_info || null,
      completed_steps,
      status: 'planned'
    });
  } catch (error) {
    console.error('Error creating release:', error);
    res.status(500).json({ error: 'Failed to create release' });
  }
};


exports.updateRelease = async (req, res) => {
  try {
    const { id } = req.params;
    const { additional_info, completed_steps, name, date } = req.body;


    const [rows] = await db.query('SELECT * FROM releases WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Release not found' });
    }

    const row = rows[0];
    let currentCompletedSteps = parseCompletedSteps(row.completed_steps);
    let currentAdditionalInfo = row.additional_info;
    let currentName = row.name;
    let currentDate = row.date;


    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Name must be a valid non-empty string.' });
      }
      currentName = name.trim();
    }


    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ error: 'Invalid date format.' });
      }
      currentDate = parsedDate;
    }


    if (completed_steps !== undefined) {
      if (!Array.isArray(completed_steps)) {
        return res.status(400).json({ error: 'completed_steps must be an array of strings.' });
      }


      const filteredSteps = completed_steps.filter(step => STEPS.includes(step));
      currentCompletedSteps = [...new Set(filteredSteps)];
    }


    if (additional_info !== undefined) {
      currentAdditionalInfo = additional_info === '' ? null : additional_info;
    }

    const completedStepsJson = JSON.stringify(currentCompletedSteps);


    await db.query(
      'UPDATE releases SET name = ?, date = ?, additional_info = ?, completed_steps = ? WHERE id = ?',
      [currentName, currentDate, currentAdditionalInfo, completedStepsJson, id]
    );

    res.json({
      id: parseInt(id, 10),
      name: currentName,
      date: currentDate,
      additional_info: currentAdditionalInfo,
      completed_steps: currentCompletedSteps,
      status: calculateStatus(currentCompletedSteps),
      created_at: row.created_at
    });
  } catch (error) {
    console.error('Error updating release:', error);
    res.status(500).json({ error: 'Failed to update release' });
  }
};


exports.deleteRelease = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM releases WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Release not found' });
    }

    res.json({ success: true, message: 'Release deleted successfully.' });
  } catch (error) {
    console.error('Error deleting release:', error);
    res.status(500).json({ error: 'Failed to delete release' });
  }
};


exports.STEPS = STEPS;
