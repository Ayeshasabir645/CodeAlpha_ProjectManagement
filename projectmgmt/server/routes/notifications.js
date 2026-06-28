const router = require("express").Router();
const pool   = require("../db/pool");
const auth   = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  const r = await pool.query(
    "SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20",
    [req.user.id]
  );
  res.json(r.rows);
});

router.patch("/read-all", auth, async (req, res) => {
  await pool.query("UPDATE notifications SET is_read=TRUE WHERE user_id=$1", [req.user.id]);
  res.json({ success: true });
});

module.exports = router;
