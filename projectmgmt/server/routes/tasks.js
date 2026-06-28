const router = require("express").Router();
const pool   = require("../db/pool");
const auth   = require("../middleware/auth");

// GET tasks for a project
router.get("/project/:projectId", auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT t.*, u.name AS assignee_name, u.avatar AS assignee_avatar,
              c.name AS creator_name
       FROM tasks t
       LEFT JOIN users u ON u.id=t.assigned_to
       LEFT JOIN users c ON c.id=t.created_by
       WHERE t.project_id=$1 ORDER BY t.created_at ASC`,
      [req.params.projectId]
    );
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST create task
router.post("/", auth, async (req, res) => {
  const { project_id, title, description, status, priority, assigned_to, due_date } = req.body;
  if (!project_id || !title) return res.status(400).json({ error: "project_id and title required" });
  try {
    const r = await pool.query(
      `INSERT INTO tasks (project_id,title,description,status,priority,assigned_to,created_by,due_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [project_id, title, description||"", status||"todo", priority||"medium", assigned_to||null, req.user.id, due_date||null]
    );
    const task = r.rows[0];

    // Notify assigned user
    if (assigned_to && assigned_to !== req.user.id) {
      await pool.query(
        "INSERT INTO notifications (user_id,message) VALUES ($1,$2)",
        [assigned_to, `You were assigned a new task: "${title}"`]
      );
      req.io.to(`project_${project_id}`).emit("notification", { user_id: assigned_to });
    }

    req.io.to(`project_${project_id}`).emit("task_created", task);
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PATCH update task (status, title, assignee, etc)
router.patch("/:id", auth, async (req, res) => {
  const { title, description, status, priority, assigned_to, due_date } = req.body;
  try {
    const r = await pool.query(
      `UPDATE tasks SET
         title=COALESCE($1,title),
         description=COALESCE($2,description),
         status=COALESCE($3,status),
         priority=COALESCE($4,priority),
         assigned_to=COALESCE($5,assigned_to),
         due_date=COALESCE($6,due_date)
       WHERE id=$7 RETURNING *`,
      [title, description, status, priority, assigned_to, due_date, req.params.id]
    );
    const task = r.rows[0];
    req.io.to(`project_${task.project_id}`).emit("task_updated", task);
    res.json(task);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE task
router.delete("/:id", auth, async (req, res) => {
  try {
    const r = await pool.query("DELETE FROM tasks WHERE id=$1 RETURNING project_id", [req.params.id]);
    req.io.to(`project_${r.rows[0]?.project_id}`).emit("task_deleted", { id: parseInt(req.params.id) });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
