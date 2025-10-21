const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const auctionRoutes = require("./routes/auction");
const joinAuctionRoutes = require("./routes/joinAuction");
const placeBidRoutes = require("./routes/placeBid");
const paymentRoutes = require("./routes/payment");

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json()); 

// Connect to MongoDB
mongoose.connect("mongodb+srv://spiceschain:12345@cluster0.0lbyq9u.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("Database connection error:", err));

// Routes
app.use('/api/auctions', auctionRoutes);
app.use('/api/join-auctions', joinAuctionRoutes);
app.use('/api/bids', placeBidRoutes);
app.use('/api/payments', paymentRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Auction service is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(` Server running at http://localhost:${PORT}`);
    console.log(` Auction API available at http://localhost:${PORT}/api/auctions`);
});
