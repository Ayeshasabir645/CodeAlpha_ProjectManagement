const router = require("express").Router();
const pool   = require("../db/pool");
const auth   = require("../middleware/auth");

// GET comments for a task
router.get("/task/:taskId", auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT c.*, u.name AS user_name, u.avatar AS user_avatar
       FROM comments c JOIN users u ON u.id=c.user_id
       WHERE c.task_id=$1 ORDER BY c.created_at ASC`,
      [req.params.taskId]
    );
    res.json(r.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST add comment
router.post("/", auth, async (req, res) => {
  const { task_id, content } = req.body;
  if (!task_id || !content) return res.status(400).json({ error: "task_id and content required" });
  try {
    const r = await pool.query(
      "INSERT INTO comments (task_id,user_id,content) VALUES ($1,$2,$3) RETURNING *",
      [task_id, req.user.id, content]
    );
    const comment = r.rows[0];

    // Get task info for socket emit
    const task = await pool.query("SELECT project_id, title FROM tasks WHERE id=$1", [task_id]);
    req.io.to(`project_${task.rows[0]?.project_id}`).emit("comment_added", {
      ...comment, user_name: req.user.name, task_title: task.rows[0]?.title
    });

    res.status(201).json(comment);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE comment
router.delete("/:id", auth, async (req, res) => {
  try {
    await pool.query("DELETE FROM comments WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
