const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const pool    = require("../db/pool");
const auth    = require("../middleware/auth");

const AVATARS = ["👤","🧑","👩","🧑‍💻","👩‍💻","🧑‍🎨","👨‍🚀","🦸"];

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "All fields required" });
  try {
    const exists = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
    if (exists.rows.length) return res.status(409).json({ error: "Email already registered" });
    const hash   = await bcrypt.hash(password, 10);
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const r = await pool.query(
      "INSERT INTO users (name,email,password,avatar) VALUES ($1,$2,$3,$4) RETURNING id,name,email,avatar",
      [name, email, hash, avatar]
    );
    const user  = r.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Fields required" });
  try {
    const r = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    const user = r.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get("/me", auth, async (req, res) => {
  const r = await pool.query("SELECT id,name,email,avatar FROM users WHERE id=$1", [req.user.id]);
  res.json(r.rows[0]);
});

router.get("/users", auth, async (req, res) => {
  const r = await pool.query("SELECT id,name,email,avatar FROM users ORDER BY name");
  res.json(r.rows);
});

module.exports = router;
