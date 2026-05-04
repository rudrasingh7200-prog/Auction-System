require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Auction = require('./models/Auction');
const Bid = require('./models/Bid');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/auction_db';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clean existing data
    await User.deleteMany({});
    await Auction.deleteMany({});
    await Bid.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const password = await bcrypt.hash('password123', 12);
    const adminPassword = await bcrypt.hash('admin123', 12);

    const users = await User.insertMany([
      {
        name: 'Alex Johnson',
        email: 'test@auction.com',
        password,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
        bio: 'Avid collector and auction enthusiast.',
        role: 'user',
      },
      {
        name: 'Admin User',
        email: 'admin@auction.com',
        password: adminPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
        bio: 'Platform administrator.',
        role: 'admin',
      },
      {
        name: 'Sarah Chen',
        email: 'sarah@example.com',
        password,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        bio: 'Art dealer and collector.',
      },
      {
        name: 'Mike Williams',
        email: 'mike@example.com',
        password,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
        bio: 'Tech enthusiast and vintage car lover.',
      },
    ]);

    console.log(`✅ Created ${users.length} users`);
    console.log('   test@auction.com / password123');
    console.log('   admin@auction.com / admin123');

    const [alex, admin, sarah, mike] = users;

    const now = new Date();
    const future = (hours) => new Date(now.getTime() + hours * 3600 * 1000);
    const past = (hours) => new Date(now.getTime() - hours * 3600 * 1000);

    // Create auctions
    const auctionData = [
      {
        title: 'Apple MacBook Pro M3 Max 16"',
        description: 'Brand new sealed MacBook Pro with M3 Max chip. 36GB RAM, 1TB SSD. Still in original packaging. Purchased as a gift but already have one.',
        category: 'Electronics',
        startingPrice: 2800,
        currentPrice: 3150,
        endTime: future(36),
        condition: 'New',
        location: 'San Francisco, CA',
        shipping: 'Free shipping with insurance',
        tags: ['apple', 'macbook', 'laptop', 'M3'],
        images: [{ url: 'https://picsum.photos/seed/macbook/800/600', publicId: '' }],
        seller: mike._id,
        status: 'active',
      },
      {
        title: 'Vintage Diamond Engagement Ring 2.5ct',
        description: 'Stunning Art Deco diamond engagement ring from the 1920s. 2.5ct center diamond, VS1 clarity, H color. Comes with GIA certificate.',
        category: 'Jewelry',
        startingPrice: 8000,
        currentPrice: 9200,
        endTime: future(8),
        condition: 'Like New',
        location: 'New York, NY',
        shipping: 'Fully insured overnight shipping',
        tags: ['diamond', 'vintage', 'engagement', 'art deco'],
        images: [{ url: 'https://picsum.photos/seed/ring/800/600', publicId: '' }],
        seller: sarah._id,
        status: 'active',
      },
      {
        title: 'Original Abstract Oil Painting "Cosmic Drift"',
        description: 'Large-format original oil painting by emerging artist Marcus Bell. 48" x 60", signed and dated 2023. Certificate of authenticity included.',
        category: 'Art',
        startingPrice: 1200,
        currentPrice: 1850,
        endTime: future(72),
        condition: 'New',
        location: 'Los Angeles, CA',
        shipping: 'Professional art shipping & crating',
        tags: ['original', 'oil painting', 'abstract', 'modern'],
        images: [{ url: 'https://picsum.photos/seed/painting/800/600', publicId: '' }],
        seller: alex._id,
        status: 'active',
      },
      {
        title: '1967 Ford Mustang Fastback — Restored',
        description: 'Completely restored 1967 Ford Mustang Fastback in Candy Apple Red. 289 V8, 4-speed manual. Numbers matching, full documentation.',
        category: 'Vehicles',
        startingPrice: 45000,
        currentPrice: 52000,
        endTime: future(120),
        condition: 'Good',
        location: 'Dallas, TX',
        shipping: 'Buyer arranges transport',
        tags: ['mustang', 'ford', 'classic', 'muscle car', '1967'],
        images: [{ url: 'https://picsum.photos/seed/mustang/800/600', publicId: '' }],
        seller: mike._id,
        status: 'active',
      },
      {
        title: 'Ancient Greek Amphora — 5th Century BC',
        description: 'Authentic ancient Greek amphora depicting athletes. Provenance documentation from 1965 collection. Museum quality piece with complete authentication.',
        category: 'Collectibles',
        startingPrice: 15000,
        currentPrice: 18500,
        endTime: future(48),
        condition: 'Fair',
        location: 'Boston, MA',
        shipping: 'Professionally packed, fully insured',
        tags: ['ancient', 'greek', 'amphora', 'museum', 'authentic'],
        images: [{ url: 'https://picsum.photos/seed/amphora/800/600', publicId: '' }],
        seller: sarah._id,
        status: 'active',
      },
      {
        title: 'Hermès Birkin 35 — Togo Leather',
        description: 'Pristine Hermès Birkin 35 in Gold Togo leather with Palladium hardware. Comes with full set, receipt, and Hermès box. Never carried.',
        category: 'Fashion',
        startingPrice: 18000,
        currentPrice: 21500,
        endTime: future(24),
        condition: 'New',
        location: 'Beverly Hills, CA',
        shipping: 'White glove delivery',
        tags: ['hermes', 'birkin', 'luxury', 'handbag'],
        images: [{ url: 'https://picsum.photos/seed/birkin/800/600', publicId: '' }],
        seller: sarah._id,
        status: 'active',
      },
      {
        title: 'Rolex Submariner Date 126610LN',
        description: 'Unworn Rolex Submariner Date in Black dial and bezel. Full set with box, papers, and Rolex warranty card. Reference 126610LN.',
        category: 'Jewelry',
        startingPrice: 12000,
        currentPrice: 14800,
        endTime: future(6),
        condition: 'New',
        location: 'Miami, FL',
        shipping: 'Fully insured overnight FedEx',
        tags: ['rolex', 'submariner', 'watch', 'luxury'],
        images: [{ url: 'https://picsum.photos/seed/rolex/800/600', publicId: '' }],
        seller: mike._id,
        status: 'active',
      },
      {
        title: 'Rare Pokemon Card — Charizard 1st Edition PSA 9',
        description: 'PSA 9 Mint 1999 Base Set 1st Edition Charizard. One of the most iconic Pokemon cards ever printed. Investment-grade piece.',
        category: 'Collectibles',
        startingPrice: 5000,
        currentPrice: 7200,
        endTime: future(18),
        condition: 'Like New',
        location: 'Seattle, WA',
        shipping: 'Registered mail, fully insured',
        tags: ['pokemon', 'charizard', 'PSA', 'first edition', 'rare'],
        images: [{ url: 'https://picsum.photos/seed/pokemon/800/600', publicId: '' }],
        seller: alex._id,
        status: 'active',
      },
      {
        title: 'Vintage Gibson Les Paul Standard 1959',
        description: 'Extremely rare 1959 Gibson Les Paul Standard in sunburst finish. All original PAF pickups, original case. One of the most collectible guitars ever.',
        category: 'Collectibles',
        startingPrice: 80000,
        currentPrice: 95000,
        endTime: future(96),
        condition: 'Good',
        location: 'Nashville, TN',
        shipping: 'Professional music shipping',
        tags: ['gibson', 'les paul', 'vintage', 'guitar', '1959'],
        images: [{ url: 'https://picsum.photos/seed/guitar/800/600', publicId: '' }],
        seller: sarah._id,
        status: 'active',
      },
      {
        title: 'Sony PlayStation 5 Console Bundle',
        description: 'PS5 Disc Edition with 3 controllers, 5 games (God of War, Spider-Man, etc.). Perfect condition, barely used.',
        category: 'Electronics',
        startingPrice: 600,
        currentPrice: 720,
        endTime: past(2),
        condition: 'Like New',
        location: 'Chicago, IL',
        shipping: 'Free expedited shipping',
        tags: ['playstation', 'PS5', 'gaming', 'sony'],
        images: [{ url: 'https://picsum.photos/seed/ps5/800/600', publicId: '' }],
        seller: mike._id,
        status: 'ended',
        winner: alex._id,
      },
    ];

    const auctions = await Auction.insertMany(auctionData);
    console.log(`✅ Created ${auctions.length} auctions`);

    // Create some bids
    const bidData = [];
    const bidders = [alex, sarah, mike];

    for (const auction of auctions.filter((a) => a.status === 'active')) {
      const numBids = Math.floor(Math.random() * 5) + 1;
      let price = auction.startingPrice;

      for (let i = 0; i < numBids; i++) {
        price += Math.floor(Math.random() * 200) + 50;
        const bidder = bidders[i % bidders.length];
        if (bidder._id.toString() !== auction.seller.toString()) {
          bidData.push({
            auction: auction._id,
            bidder: bidder._id,
            amount: price,
            createdAt: new Date(now.getTime() - (numBids - i) * 3600 * 1000),
          });
        }
      }

      // Update auction bid refs
      const auctionBids = bidData.filter((b) => b.auction.toString() === auction._id.toString());
      if (auctionBids.length > 0) {
        const lastBid = auctionBids[auctionBids.length - 1];
        await Auction.findByIdAndUpdate(auction._id, {
          currentPrice: lastBid.amount,
          highestBidder: lastBid.bidder,
        });
      }
    }

    const bids = await Bid.insertMany(bidData);
    console.log(`✅ Created ${bids.length} bids`);

    // Link bids to auctions
    for (const bid of bids) {
      await Auction.findByIdAndUpdate(bid.auction, { $push: { bids: bid._id } });
    }

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Login credentials:');
    console.log('   User:  test@auction.com  /  password123');
    console.log('   Admin: admin@auction.com /  admin123');
    console.log('\n🌐 Start the servers and visit http://localhost:5173');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();
