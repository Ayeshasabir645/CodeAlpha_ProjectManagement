const router = require("express").Router();
const pool   = require("../db/pool");
const auth   = require("../middleware/auth");

// GET all projects for current user
router.get("/", auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT p.*, u.name AS owner_name,
        (SELECT COUNT(*) FROM tasks WHERE project_id=p.id) AS task_count,
        (SELECT COUNT(*) FROM project_members WHERE project_id=p.id) AS member_count
       FROM projects p
       JOIN users u ON u.id=p.owner_id
       WHERE p.owner_id=$1
          OR p.id IN (SELECT project_id FROM project_members WHERE user_id=$1)
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET single project with members
router.get("/:id", auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT p.*, u.name AS owner_name FROM projects p
       JOIN users u ON u.id=p.owner_id WHERE p.id=$1`, [req.params.id]
    );
    if (!r.rows.length) return res.status(404).json({ error: "Not found" });

    const members = await pool.query(
      `SELECT u.id, u.name, u.email, u.avatar, pm.role
       FROM project_members pm JOIN users u ON u.id=pm.user_id
       WHERE pm.project_id=$1`, [req.params.id]
    );
    res.json({ ...r.rows[0], members: members.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST create project
router.post("/", auth, async (req, res) => {
  const { name, description, color } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  try {
    const r = await pool.query(
      "INSERT INTO projects (name,description,owner_id,color) VALUES ($1,$2,$3,$4) RETURNING *",
      [name, description || "", req.user.id, color || "#6366f1"]
    );
    // Auto-add creator as admin member
    await pool.query(
      "INSERT INTO project_members (project_id,user_id,role) VALUES ($1,$2,'admin')",
      [r.rows[0].id, req.user.id]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST add member
router.post("/:id/members", auth, async (req, res) => {
  const { user_id } = req.body;
  try {
    await pool.query(
      "INSERT INTO project_members (project_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
      [req.params.id, user_id]
    );
    // Notify the added user
    const proj = await pool.query("SELECT name FROM projects WHERE id=$1", [req.params.id]);
    await pool.query(
      "INSERT INTO notifications (user_id,message) VALUES ($1,$2)",
      [user_id, `You were added to project "${proj.rows[0]?.name}"`]
    );
    req.io.to(`project_${req.params.id}`).emit("member_added", { user_id });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE project
router.delete("/:id", auth, async (req, res) => {
  try {
    await pool.query("DELETE FROM projects WHERE id=$1 AND owner_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
