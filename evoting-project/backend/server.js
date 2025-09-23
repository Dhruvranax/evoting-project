// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ================== Middleware ==================
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ================== MongoDB Connection ==================
mongoose.connect("mongodb://127.0.0.1:27017/evoting")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

// ================== Schemas ==================
const userSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  hasVoted: { type: Boolean, default: false },
  votedCandidate: { type: String, default: "" }
});
const User = mongoose.model("User", userSchema);

const adminSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const Admin = mongoose.model("Admin", adminSchema);

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  party: { type: String, required: true },
  electionId: { type: String, required: true },
  candidateId: { type: String, required: true },
  votes: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  image: { type: String }
});
const Candidate = mongoose.model("Candidate", candidateSchema);

const voteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  candidateId: { type: String, required: true },
  candidateName: { type: String, required: true },
  candidateParty: { type: String, required: true },
  electionId: { type: String, required: true },
  electionTitle: { type: String, required: true },
  votedAt: { type: Date, default: Date.now }
});
const Vote = mongoose.model("Vote", voteSchema);

// ================== Helper Functions ==================

// પરસેન્ટેજ અપડેટ કરવાનું ફંક્શન
const updateCandidatePercentages = async (electionId) => {
  try {
    const candidates = await Candidate.find({ electionId });
    const totalVotes = candidates.reduce((sum, cand) => sum + cand.votes, 0);
    
    for (let candidate of candidates) {
      candidate.percentage = totalVotes > 0 ? Math.round((candidate.votes / totalVotes) * 100) : 0;
      await candidate.save();
    }
  } catch (err) {
    console.error("Error updating percentages:", err);
  }
};

// ================== USER ROUTES ==================

// User Register
app.post("/api/user/register", async (req, res) => {
  try {
    const { fullname, email, password } = req.body;
    if (!fullname || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists with this email" });
    }

    const newUser = new User({
      fullname: fullname.trim(),
      email: email.toLowerCase().trim(),
      password
    });
    await newUser.save();

    res.status(201).json({
      success: true,
      message: "✅ User registered successfully",
      user: { id: newUser._id, fullname: newUser.fullname, email: newUser.email }
    });
  } catch (err) {
    console.error("❌ User Register Error:", err);
    res.status(500).json({ success: false, message: "Server error during registration" });
  }
});

// User Login
app.post("/api/user/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.password !== password) return res.status(401).json({ success: false, message: "Incorrect password" });

    res.status(200).json({
      success: true,
      message: "✅ User logged in successfully",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        hasVoted: user.hasVoted,
        votedCandidate: user.votedCandidate
      }
    });
  } catch (err) {
    console.error("❌ User Login Error:", err);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
});

// ================== ADMIN ROUTES ==================

// Admin Register
app.post("/api/admin/register", async (req, res) => {
  try {
    const { fullname, email, password } = req.body;
    if (!fullname || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: "Admin already exists" });
    }

    const newAdmin = new Admin({
      fullname: fullname.trim(),
      email: email.toLowerCase().trim(),
      password
    });
    await newAdmin.save();

    res.status(201).json({ success: true, message: "✅ Admin registered successfully" });
  } catch (err) {
    console.error("❌ Admin Register Error:", err);
    res.status(500).json({ success: false, message: "Server error during admin registration" });
  }
});

// Admin Login
app.post("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) return res.status(404).json({ success: false, message: "Admin not found" });
    if (admin.password !== password) return res.status(401).json({ success: false, message: "Incorrect password" });

    res.status(200).json({
      success: true,
      message: "✅ Admin logged in successfully",
      admin: { id: admin._id, fullname: admin.fullname, email: admin.email }
    });
  } catch (err) {
    console.error("❌ Admin Login Error:", err);
    res.status(500).json({ success: false, message: "Server error during admin login" });
  }
});

// ================== ADMIN DASHBOARD ROUTES ==================

// Statistics for admin dashboard
app.get("/api/admin/statistics", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const votedUsers = await User.countDocuments({ hasVoted: true });
    const totalCandidates = await Candidate.countDocuments();
    const totalVotes = await Vote.countDocuments();
    const votingPercentage = totalUsers > 0 ? Math.round((votedUsers / totalUsers) * 100) : 0;

    res.json({
      success: true,
      totalUsers,
      votedUsers,
      totalCandidates,
      totalVotes,
      votingPercentage
    });
  } catch (err) {
    console.error("Error fetching statistics:", err);
    res.status(500).json({ success: false, message: "Error fetching statistics" });
  }
});

// Get all users
app.get("/api/admin/users", async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 });
    res.json({ success: true, users });
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
});

// Get all candidates
app.get("/api/admin/candidates", async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.json({ success: true, candidates });
  } catch (err) {
    console.error("Error fetching candidates:", err);
    res.status(500).json({ success: false, message: "Error fetching candidates" });
  }
});

// Get all votes
app.get("/api/admin/votes", async (req, res) => {
  try {
    const votes = await Vote.find().sort({ votedAt: -1 });
    res.json({ success: true, votes });
  } catch (err) {
    console.error("Error fetching votes:", err);
    res.status(500).json({ success: false, message: "Error fetching votes" });
  }
});

// ================== ADMIN ADD VOTE (FIXED) ==================
app.post("/api/admin/add-vote", async (req, res) => {
  try {
    const { candidateName, candidateParty, electionId, electionTitle } = req.body;

    if (!candidateName || !candidateParty || !electionId || !electionTitle) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // candidateId જનરેટ કરો
    const candidateId = `cand_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // વોટ રેકોર્ડ બનાવો
    const userId = null;
    const userName = "Admin";
    const userEmail = "admin@evoting.com";

    const newVote = new Vote({
      userId,
      userName,
      userEmail,
      candidateId,
      candidateName,
      candidateParty,
      electionId,
      electionTitle
    });
    await newVote.save();

    // Candidate શોધો અથવા નવો બનાવો
    let candidate = await Candidate.findOne({ 
      candidateId: candidateId,
      electionId: electionId 
    });

    if (!candidate) {
      candidate = new Candidate({
        name: candidateName,
        party: candidateParty,
        electionId: electionId,
        candidateId: candidateId,
        votes: 0,
        percentage: 0
      });
    }

    candidate.votes += 1;
    await candidate.save();

    // ટોટલ વોટ્સ ગણો અને પરસેન્ટેજ અપડેટ કરો
    await updateCandidatePercentages(electionId);

    res.status(201).json({ success: true, message: "✅ Vote added successfully", vote: newVote });
  } catch (err) {
    console.error("❌ Error adding vote:", err);
    res.status(500).json({ success: false, message: "Server error while adding vote" });
  }
});

// ================== VOTING ROUTES ==================

// User vote submission
app.post("/api/vote/submit", async (req, res) => {
  try {
    const { userId, candidateId, candidateName, candidateParty, electionId, electionTitle } = req.body;

    if (!userId || !candidateId || !candidateName || !candidateParty || !electionId || !electionTitle) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Check if user already voted
    const existingVote = await Vote.findOne({ userId, electionId });
    if (existingVote) {
      return res.status(400).json({ success: false, message: "User has already voted in this election" });
    }

    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Create vote record
    const newVote = new Vote({
      userId,
      userName: user.fullname,
      userEmail: user.email,
      candidateId,
      candidateName,
      candidateParty,
      electionId,
      electionTitle
    });
    await newVote.save();

    // Update user voting status
    user.hasVoted = true;
    user.votedCandidate = candidateName;
    await user.save();

    // Update candidate votes
    let candidate = await Candidate.findOne({ candidateId, electionId });
    if (!candidate) {
      candidate = new Candidate({
        name: candidateName,
        party: candidateParty,
        electionId,
        candidateId,
        votes: 0,
        percentage: 0
      });
    }
    candidate.votes += 1;
    await candidate.save();

    // Update percentages
    await updateCandidatePercentages(electionId);

    res.status(201).json({ success: true, message: "Vote submitted successfully" });
  } catch (err) {
    console.error("Vote submission error:", err);
    res.status(500).json({ success: false, message: "Server error during vote submission" });
  }
});

// Get candidates for specific election
app.get("/api/candidates/:electionId", async (req, res) => {
  try {
    const { electionId } = req.params;
    const candidates = await Candidate.find({ electionId });
    
    res.json({ success: true, candidates });
  } catch (err) {
    console.error("Error fetching candidates:", err);
    res.status(500).json({ success: false, message: "Error fetching candidates" });
  }
});

// Get election details
app.get("/api/elections/:electionId", async (req, res) => {
  try {
    const { electionId } = req.params;
    
    // Mock election data - તમે તમારા ડેટાબેઝમાં elections collection બનાવી શકો છો
    const election = {
      id: electionId,
      title: "Student Union Election 2025",
      description: "Vote for your student union representatives",
      startTime: new Date(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      status: "active"
    };
    
    res.json({ success: true, election });
  } catch (err) {
    console.error("Error fetching election:", err);
    res.status(500).json({ success: false, message: "Error fetching election" });
  }
});

// ================== START SERVER ==================
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));