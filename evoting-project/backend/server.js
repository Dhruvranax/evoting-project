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
      admin: {
         id: admin._id, fullname: admin.fullname, email: admin.email 
        }
    });
  } catch (err) {
    console.error("❌ Admin Login Error:", err);
    res.status(500).json({ success: false, message: "Server error during admin login" });
  }
});

// ================== ADMIN DASHBOARD ROUTES ==================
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

// ================== USER CRUD OPERATIONS ==================
app.get("/api/admin/users", async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 });
    res.json({ success: true, users });
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
});

app.post("/api/admin/users", async (req, res) => {
  try {
    const { fullname, email, password, hasVoted, votedCandidate } = req.body;
    
    if (!fullname || !email || !password) {
      return res.status(400).json({ success: false, message: "Fullname, email and password are required" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists with this email" });
    }

    const newUser = new User({
      fullname,
      email: email.toLowerCase(),
      password,
      hasVoted: hasVoted || false,
      votedCandidate: votedCandidate || ""
    });

    await newUser.save();
    res.status(201).json({ success: true, message: "User created successfully", user: newUser });
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ success: false, message: "Error creating user" });
  }
});

app.put("/api/admin/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { fullname, email, password, hasVoted, votedCandidate } = req.body;

    if (!fullname || !email) {
      return res.status(400).json({ success: false, message: "Fullname and email are required" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Check if email is already taken by another user
    const existingUser = await User.findOne({ email: email.toLowerCase(), _id: { $ne: id } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already taken" });
    }

    user.fullname = fullname;
    user.email = email.toLowerCase();
    if (password) user.password = password;
    user.hasVoted = hasVoted || false;
    user.votedCandidate = votedCandidate || "";

    await user.save();
    res.json({ success: true, message: "User updated successfully", user });
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ success: false, message: "Error updating user" });
  }
});

// 🔧 FIXED USER DELETE ROUTE - સુધારેલું user delete endpoint
// server.js (સુધારેલા ભાગો માત્ર)

// ✅ FIXED: Better error handling in all routes
// ✅ FIXED: Proper validation for ObjectId
// ✅ FIXED: Cascade deletion for users and candidates

// Example of improved error handling in user routes:
app.delete("/api/admin/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🗑️ Deleting user with ID: ${id}`);

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid user ID format" 
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    console.log(`📝 Found user: ${user.fullname} (${user.email})`);

    // Delete user's votes first
    const deleteVotesResult = await Vote.deleteMany({ userId: id });
    console.log(`🗳️ Deleted ${deleteVotesResult.deletedCount} votes for user`);

    // Now delete the user
    await User.findByIdAndDelete(id);
    console.log("✅ User deleted successfully");

    res.json({ 
      success: true, 
      message: "User deleted successfully",
      deletedVotes: deleteVotesResult.deletedCount
    });
  } catch (err) {
    console.error("❌ Error deleting user:", err);
    
    let errorMessage = "Error deleting user";
    if (err.name === 'CastError') {
      errorMessage = "Invalid user ID format";
    } else if (err.name === 'MongoError') {
      errorMessage = "Database error occurred";
    }
    
    res.status(500).json({ 
      success: false, 
      message: errorMessage,
      error: err.message 
    });
  }
});

// ================== CANDIDATE CRUD OPERATIONS ==================
app.get("/api/admin/candidates", async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.json({ success: true, candidates });
  } catch (err) {
    console.error("Error fetching candidates:", err);
    res.status(500).json({ success: false, message: "Error fetching candidates" });
  }
});

app.post("/api/admin/candidates", async (req, res) => {
  try {
    const { name, party, electionId, candidateId, image } = req.body;
    
    if (!name || !party || !electionId || !candidateId) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingCandidate = await Candidate.findOne({ candidateId, electionId });
    if (existingCandidate) {
      return res.status(400).json({ success: false, message: "Candidate already exists in this election" });
    }

    const newCandidate = new Candidate({
      name,
      party,
      electionId,
      candidateId,
      image: image || "",
      votes: 0,
      percentage: 0
    });

    await newCandidate.save();
    res.status(201).json({ success: true, message: "Candidate created successfully", candidate: newCandidate });
  } catch (err) {
    console.error("Error creating candidate:", err);
    res.status(500).json({ success: false, message: "Error creating candidate" });
  }
});

app.put("/api/admin/candidates/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, party, electionId, candidateId, image } = req.body;

    if (!name || !party || !electionId || !candidateId) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const candidate = await Candidate.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found" });
    }

    // Check if candidateId and electionId combination is unique
    const existingCandidate = await Candidate.findOne({ 
      candidateId, 
      electionId, 
      _id: { $ne: id } 
    });
    if (existingCandidate) {
      return res.status(400).json({ success: false, message: "Candidate ID already exists in this election" });
    }

    candidate.name = name;
    candidate.party = party;
    candidate.electionId = electionId;
    candidate.candidateId = candidateId;
    candidate.image = image || "";

    await candidate.save();
    res.json({ success: true, message: "Candidate updated successfully", candidate });
  } catch (err) {
    console.error("Error updating candidate:", err);
    res.status(500).json({ success: false, message: "Error updating candidate" });
  }
});

// 🔧 FIXED CANDIDATE DELETE ROUTE - સુધારેલું candidate delete endpoint
app.delete("/api/admin/candidates/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🗑️ Deleting candidate with ID: ${id}`);

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid candidate ID format" });
    }

    const candidate = await Candidate.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found" });
    }

    console.log(`📝 Found candidate: ${candidate.name} (${candidate.party})`);

    // Store electionId before deletion - ડિલીટ કરતા પહેલાં electionId સ્ટોર કરો
    const electionId = candidate.electionId;
    const candidateId = candidate.candidateId;

    // Delete all votes for this candidate - આ candidate માટેની બધી વોટ્સ ડિલીટ કરો
    const deleteVotesResult = await Vote.deleteMany({ 
      candidateId: candidateId, 
      electionId: electionId 
    });
    console.log(`🗳️ Deleted ${deleteVotesResult.deletedCount} votes for candidate`);

    // Now delete the candidate - હવે candidate ડિલીટ કરો
    await Candidate.findByIdAndDelete(id);
    console.log("✅ Candidate deleted successfully");

    // Update percentages for remaining candidates - બાકીના candidates ની ટકાવારી અપડેટ કરો
    await updateCandidatePercentages(electionId);

    res.json({ 
      success: true, 
      message: "Candidate deleted successfully",
      deletedVotes: deleteVotesResult.deletedCount
    });
  } catch (err) {
    console.error("❌ Error deleting candidate:", err);
    
    let errorMessage = "Error deleting candidate";
    if (err.name === 'CastError') {
      errorMessage = "Invalid candidate ID format";
    }
    
    res.status(500).json({ 
      success: false, 
      message: errorMessage,
      error: err.message 
    });
  }
});

// ================== VOTE CRUD OPERATIONS ==================
app.get("/api/admin/votes", async (req, res) => {
  try {
    const votes = await Vote.find().sort({ votedAt: -1 });
    res.json({ success: true, votes });
  } catch (err) {
    console.error("Error fetching votes:", err);
    res.status(500).json({ success: false, message: "Error fetching votes" });
  }
});

app.post("/api/admin/add-vote", async (req, res) => {
  try {
    const { candidateName, candidateParty, electionId, electionTitle } = req.body;

    if (!candidateName || !candidateParty || !electionId || !electionTitle) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const candidateId = `cand_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newVote = new Vote({
      userId: null,
      userName: "Admin",
      userEmail: "admin@evoting.com",
      candidateId,
      candidateName,
      candidateParty,
      electionId,
      electionTitle
    });
    await newVote.save();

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
    await updateCandidatePercentages(electionId);

    res.status(201).json({ success: true, message: "✅ Vote added successfully", vote: newVote });
  } catch (err) {
    console.error("❌ Error adding vote:", err);
    res.status(500).json({ success: false, message: "Server error while adding vote" });
  }
});

// 🔧 FIXED VOTE DELETE ROUTE - સુધારેલું vote delete endpoint
app.delete("/api/admin/votes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🗑️ Deleting vote with ID: ${id}`);

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid vote ID format" });
    }

    const vote = await Vote.findById(id);
    if (!vote) {
      return res.status(404).json({ success: false, message: "Vote not found" });
    }

    console.log(`📝 Found vote for candidate: ${vote.candidateName}`);

    // Find and update candidate votes - candidate શોધો અને વોટ્સ અપડેટ કરો
    const candidate = await Candidate.findOne({ 
      candidateId: vote.candidateId, 
      electionId: vote.electionId 
    });
    
    if (candidate) {
      if (candidate.votes > 0) {
        candidate.votes -= 1;
        await candidate.save();
        console.log(`📊 Updated candidate votes: ${candidate.votes}`);
        
        // Update percentages - ટકાવારી અપડેટ કરો
        await updateCandidatePercentages(vote.electionId);
        console.log("✅ Percentages updated");
      }
    }

    // Delete the vote - વોટ ડિલીટ કરો
    await Vote.findByIdAndDelete(id);
    console.log("✅ Vote deleted successfully");

    res.json({ 
      success: true, 
      message: "Vote deleted successfully",
      candidateUpdated: !!candidate
    });
  } catch (err) {
    console.error("❌ Error deleting vote:", err);
    
    let errorMessage = "Error deleting vote";
    if (err.name === 'CastError') {
      errorMessage = "Invalid vote ID format";
    }
    
    res.status(500).json({ 
      success: false, 
      message: errorMessage,
      error: err.message 
    });
  }
});

// ================== VOTING ROUTES ==================
app.post("/api/vote/submit", async (req, res) => {
  try {
    const { userId, candidateId, candidateName, candidateParty, electionId, electionTitle } = req.body;

    if (!userId || !candidateId || !candidateName || !candidateParty || !electionId || !electionTitle) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingVote = await Vote.findOne({ userId, electionId });
    if (existingVote) {
      return res.status(400).json({ success: false, message: "User has already voted in this election" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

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

    user.hasVoted = true;
    user.votedCandidate = candidateName;
    await user.save();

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
    await updateCandidatePercentages(electionId);

    res.status(201).json({ success: true, message: "Vote submitted successfully" });
  } catch (err) {
    console.error("Vote submission error:", err);
    res.status(500).json({ success: false, message: "Server error during vote submission" });
  }
});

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

app.get("/api/elections/:electionId", async (req, res) => {
  try {
    const { electionId } = req.params;
    const election = {
      id: electionId,
      title: "Student Union Election 2025",
      description: "Vote for your student union representatives",
      startTime: new Date(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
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