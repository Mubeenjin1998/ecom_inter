// ==================== CONFIG & SETUP ====================
const express = require('express');
const mongoose = require('mongoose');
const app = express();

app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/ecommerce_db', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true
});

// ==================== SCHEMAS ====================
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, index: true },
  age: Number,
  city: String,
  country: String,
  joinedAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
});

const ProductSchema = new mongoose.Schema({
  name: String,
  category: { type: String, index: true },
  subCategory: String,
  brand: String,
  price: Number,
  stock: Number,
  rating: { type: Number, min: 0, max: 5 },
  reviews: Number,
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], index: true },
  paymentMethod: String,
  orderDate: { type: Date, default: Date.now, index: true },
  deliveryDate: Date,
  shippingAddress: {
    city: String,
    country: String,
    zipCode: String
  }
});

const ReviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true },
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  helpful: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Product = mongoose.model('Product', ProductSchema);
const Order = mongoose.model('Order', OrderSchema);
const Review = mongoose.model('Review', ReviewSchema);

// ==================== STATIC DATA GENERATION ====================
const categories = ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports', 'Beauty', 'Toys'];
const brands = ['BrandA', 'BrandX', 'TechCorp', 'StyleHub', 'HomeEssentials', 'FitLife', 'LuxBeauty'];
const cities = ['New York', 'London', 'Tokyo', 'Mumbai', 'Paris', 'Sydney', 'Toronto'];
const countries = ['USA', 'UK', 'Japan', 'India', 'France', 'Australia', 'Canada'];
const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const paymentMethods = ['credit_card', 'debit_card', 'paypal', 'crypto', 'cash_on_delivery'];

// Generate 10,000 Users
async function generateUsers() {
  const users = [];
  for (let i = 1; i <= 10000; i++) {
    users.push({
      name: `User ${i}`,
      email: `user${i}@example.com`,
      age: Math.floor(Math.random() * 50) + 18,
      city: cities[Math.floor(Math.random() * cities.length)],
      country: countries[Math.floor(Math.random() * countries.length)],
      joinedAt: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)),
      isActive: Math.random() > 0.1
    });
  }
  await User.insertMany(users);
  console.log('✓ 10,000 Users generated');
}

// Generate 5,000 Products
async function generateProducts() {
  const products = [];
  for (let i = 1; i <= 5000; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    products.push({
      name: `Product ${i}`,
      category,
      subCategory: `${category} Sub ${Math.floor(Math.random() * 5) + 1}`,
      brand: brands[Math.floor(Math.random() * brands.length)],
      price: parseFloat((Math.random() * 500 + 10).toFixed(2)),
      stock: Math.floor(Math.random() * 1000),
      rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
      reviews: Math.floor(Math.random() * 1000),
      tags: [`tag${Math.floor(Math.random() * 20)}`, `tag${Math.floor(Math.random() * 20)}`],
      createdAt: new Date(2020, Math.floor(Math.random() * 60))
    });
  }
  await Product.insertMany(products);
  console.log('✓ 5,000 Products generated');
}

// Generate 50,000 Orders
async function generateOrders() {
  const users = await User.find().select('_id').lean();
  const products = await Product.find().select('_id price').lean();
  
  const orders = [];
  for (let i = 0; i < 50000; i++) {
    const itemCount = Math.floor(Math.random() * 5) + 1;
    const items = [];
    let totalAmount = 0;
    
    for (let j = 0; j < itemCount; j++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 3) + 1;
      const price = product.price;
      items.push({ productId: product._id, quantity, price });
      totalAmount += price * quantity;
    }
    
    const orderDate = new Date(2023, Math.floor(Math.random() * 24));
    orders.push({
      userId: users[Math.floor(Math.random() * users.length)]._id,
      items,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      orderDate,
      deliveryDate: new Date(orderDate.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000),
      shippingAddress: {
        city: cities[Math.floor(Math.random() * cities.length)],
        country: countries[Math.floor(Math.random() * countries.length)],
        zipCode: `${Math.floor(Math.random() * 90000) + 10000}`
      }
    });
  }
  
  await Order.insertMany(orders);
  console.log('✓ 50,000 Orders generated');
}

// Generate 25,000 Reviews
async function generateReviews() {
  const users = await User.find().select('_id').lean();
  const products = await Product.find().select('_id').lean();
  
  const reviews = [];
  for (let i = 0; i < 25000; i++) {
    reviews.push({
      userId: users[Math.floor(Math.random() * users.length)]._id,
      productId: products[Math.floor(Math.random() * products.length)]._id,
      rating: Math.floor(Math.random() * 5) + 1,
      comment: `This is review comment ${i}`,
      helpful: Math.floor(Math.random() * 100),
      createdAt: new Date(2023, Math.floor(Math.random() * 24))
    });
  }
  
  await Review.insertMany(reviews);
  console.log('✓ 25,000 Reviews generated');
}

// ==================== AGGREGATION PIPELINES ====================

// 1. Sales Analytics - Revenue by Category & Month
// app.get('/api/analytics/revenue-by-category', async (req, res) => {
//   try {
//     const result = await Order.aggregate([
//       { $match: { status: { $in: ['delivered', 'shipped'] } } },
//       { $unwind: '$items' },
//       {
//         $lookup: {
//           from: 'products',
//           localField: 'items.productId',
//           foreignField: '_id',
//           as: 'productInfo'
//         }
//       },
//       { $unwind: '$productInfo' },
//       {
//         $group: {
//           _id: {
//             category: '$productInfo.category',
//             month: { $month: '$orderDate' },
//             year: { $year: '$orderDate' }
//           },
//           totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
//           totalOrders: { $sum: 1 },
//           avgOrderValue: { $avg: { $multiply: ['$items.price', '$items.quantity'] } }
//         }
//       },
//       {
//         $project: {
//           category: '$_id.category',
//           month: '$_id.month',
//           year: '$_id.year',
//           totalRevenue: { $round: ['$totalRevenue', 2] },
//           totalOrders: 1,
//           avgOrderValue: { $round: ['$avgOrderValue', 2] }
//         }
//       },
//       { $sort: { '_id.year': -1, '_id.month': -1, totalRevenue: -1 } },
//       { $limit: 50 }
//     ]);
    
//     res.json({ success: true, data: result, count: result.length });
//   } catch (error) {
//     res.status(500).json({ success: false, error: error.message });
//   }
// });

app.get('/api/analytics/revenue-by-category', async (req, res) => {

    try{
        const result = await Order.aggregate([
            {$match:{status:'delivered'}},
            {
              $unwind: '$items'

            },
            {
              $lookup:{
                from:'products',
                localField:'items.productId',
                foreignField:'_id',
                as:'productInfo'

              }
            },
            { $unwind: '$productInfo' },
       {
  $group: {
    _id: {
      category: '$productInfo.category',
      month: { $month: '$orderDate' },
      year: { $year: '$orderDate' }
    },
    totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] }},
    totalOrders: { $sum: 1 },
    avgOrderValue: { $avg: { $multiply: ['$items.price', '$items.quantity'] }}
  }
},

            {
              $project:{
                category:'$_id.category',
                month:'$_id.month',
                year:'$_id.year',
                totalRevenue: { $round: ['$totalRevenue', 2] },
                totalOrders: 1,
                avgOrderValue: { $round: ['$avgOrderValue', 2] }

              }
            }

        ])

        console.log(result)
        res.json({success:true, data:result, count:result.length})  

    }catch(error){
        console.log(error)
    }

})

// 2. Top Performing Products
// app.get('/api/analytics/top-products', async (req, res) => {
//   try {
//     const result = await Order.aggregate([
//       { $match: { status: 'delivered' } },
//       { $unwind: '$items' },
//       {
//         $group: {
//           _id: '$items.productId',
//           totalQuantitySold: { $sum: '$items.quantity' },
//           totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
//           orderCount: { $sum: 1 }
//         }
//       },
//       {
//         $lookup: {
//           from: 'products',
//           localField: '_id',
//           foreignField: '_id',
//           as: 'product'
//         }
//       },
//       { $unwind: '$product' },
//       {
//         $lookup: {
//           from: 'reviews',
//           localField: '_id',
//           foreignField: 'productId',
//           as: 'reviews'
//         }
//       },
//       {
//         $project: {
//           productName: '$product.name',
//           category: '$product.category',
//           brand: '$product.brand',
//           price: '$product.price',
//           totalQuantitySold: 1,
//           totalRevenue: { $round: ['$totalRevenue', 2] },
//           orderCount: 1,
//           avgRating: { $avg: '$reviews.rating' },
//           reviewCount: { $size: '$reviews' }
//         }
//       },
//       { $sort: { totalRevenue: -1 } },
//       { $limit: 20 }
//     ]);
    
//     res.json({ success: true, data: result, count: result.length });
//   } catch (error) {
//     res.status(500).json({ success: false, error: error.message });
//   }
// });



// 3. Customer Lifetime Value (CLV)
app.get('/api/analytics/customer-lifetime-value', async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: { $in: ['delivered', 'shipped'] } } },
      {
        $group: {
          _id: '$userId',
          totalSpent: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 },
          avgOrderValue: { $avg: '$totalAmount' },
          firstOrder: { $min: '$orderDate' },
          lastOrder: { $max: '$orderDate' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          userName: '$user.name',
          email: '$user.email',
          city: '$user.city',
          country: '$user.country',
          totalSpent: { $round: ['$totalSpent', 2] },
          orderCount: 1,
          avgOrderValue: { $round: ['$avgOrderValue', 2] },
          customerTenure: {
            $divide: [
              { $subtract: ['$lastOrder', '$firstOrder'] },
              1000 * 60 * 60 * 24
            ]
          },
          lifetimeValue: { $round: ['$totalSpent', 2] }
        }
      },
      { $sort: { lifetimeValue: -1 } },
      { $limit: 100 }
    ]);
    
    res.json({ success: true, data: result, count: result.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Geographic Sales Distribution
app.get('/api/analytics/geographic-distribution', async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: {
            country: '$shippingAddress.country',
            city: '$shippingAddress.city'
          },
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 },
          avgOrderValue: { $avg: '$totalAmount' },
          uniqueCustomers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          country: '$_id.country',
          city: '$_id.city',
          totalRevenue: { $round: ['$totalRevenue', 2] },
          orderCount: 1,
          avgOrderValue: { $round: ['$avgOrderValue', 2] },
          uniqueCustomers: { $size: '$uniqueCustomers' }
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 50 }
    ]);
    
    res.json({ success: true, data: result, count: result.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Product Performance with Reviews Analysis
app.get('/api/analytics/product-review-analysis', async (req, res) => {
  try {
    const result = await Review.aggregate([
      {
        $group: {
          _id: '$productId',
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
          ratingDistribution: {
            $push: '$rating'
          },
          totalHelpful: { $sum: '$helpful' }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'orders',
          let: { productId: '$_id' },
          pipeline: [
            { $unwind: '$items' },
            { $match: { $expr: { $eq: ['$items.productId', '$$productId'] }, status: 'delivered' } },
            { $group: { _id: null, totalSold: { $sum: '$items.quantity' } } }
          ],
          as: 'sales'
        }
      },
      {
        $project: {
          productName: '$product.name',
          category: '$product.category',
          brand: '$product.brand',
          price: '$product.price',
          avgRating: { $round: ['$avgRating', 2] },
          totalReviews: 1,
          totalHelpful: 1,
          totalSold: { $ifNull: [{ $arrayElemAt: ['$sales.totalSold', 0] }, 0] },
          reviewToSalesRatio: {
            $cond: {
              if: { $gt: [{ $size: '$sales' }, 0] },
              then: {
                $round: [
                  { $divide: ['$totalReviews', { $arrayElemAt: ['$sales.totalSold', 0] }] },
                  4
                ]
              },
              else: 0
            }
          }
        }
      },
      { $sort: { totalReviews: -1 } },
      { $limit: 30 }
    ]);
    
    res.json({ success: true, data: result, count: result.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. Monthly Sales Trend with Growth Rate
app.get('/api/analytics/monthly-sales-trend', async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: { $in: ['delivered', 'shipped'] } } },
      {
        $group: {
          _id: {
            year: { $year: '$orderDate' },
            month: { $month: '$orderDate' }
          },
          totalRevenue: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$totalAmount' },
          uniqueCustomers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          year: '$_id.year',
          month: '$_id.month',
          totalRevenue: { $round: ['$totalRevenue', 2] },
          totalOrders: 1,
          avgOrderValue: { $round: ['$avgOrderValue', 2] },
          uniqueCustomers: { $size: '$uniqueCustomers' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    
    // Calculate growth rate
    for (let i = 1; i < result.length; i++) {
      const current = result[i].totalRevenue;
      const previous = result[i - 1].totalRevenue;
      result[i].growthRate = parseFloat((((current - previous) / previous) * 100).toFixed(2));
    }
    
    res.json({ success: true, data: result, count: result.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. Customer Segmentation (RFM Analysis)
app.get('/api/analytics/customer-segmentation', async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: '$userId',
          recency: { $max: '$orderDate' },
          frequency: { $sum: 1 },
          monetary: { $sum: '$totalAmount' }
        }
      },
      {
        $project: {
          recency: {
            $divide: [
              { $subtract: [new Date(), '$recency'] },
              1000 * 60 * 60 * 24
            ]
          },
          frequency: 1,
          monetary: { $round: ['$monetary', 2] }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          userName: '$user.name',
          email: '$user.email',
          recencyDays: { $round: ['$recency', 0] },
          frequency: 1,
          monetary: 1,
          segment: {
            $switch: {
              branches: [
                { case: { $and: [{ $lte: ['$recency', 30] }, { $gte: ['$frequency', 10] }, { $gte: ['$monetary', 1000] }] }, then: 'VIP' },
                { case: { $and: [{ $lte: ['$recency', 60] }, { $gte: ['$frequency', 5] }] }, then: 'Loyal' },
                { case: { $and: [{ $lte: ['$recency', 90] }, { $gte: ['$frequency', 2] }] }, then: 'Potential' },
                { case: { $gte: ['$recency', 180] }, then: 'At Risk' }
              ],
              default: 'Regular'
            }
          }
        }
      },
      { $sort: { monetary: -1 } },
      { $limit: 100 }
    ]);
    
    res.json({ success: true, data: result, count: result.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. Inventory & Stock Analysis
app.get('/api/analytics/inventory-analysis', async (req, res) => {
  try {
    const result = await Product.aggregate([
      {
        $lookup: {
          from: 'orders',
          let: { productId: '$_id' },
          pipeline: [
            { $match: { status: 'delivered', orderDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
            { $unwind: '$items' },
            { $match: { $expr: { $eq: ['$items.productId', '$$productId'] } } },
            { $group: { _id: null, totalSold: { $sum: '$items.quantity' } } }
          ],
          as: 'sales'
        }
      },
      {
        $project: {
          name: 1,
          category: 1,
          brand: 1,
          price: 1,
          stock: 1,
          rating: 1,
          last30DaysSales: { $ifNull: [{ $arrayElemAt: ['$sales.totalSold', 0] }, 0] },
          stockStatus: {
            $switch: {
              branches: [
                { case: { $eq: ['$stock', 0] }, then: 'Out of Stock' },
                { case: { $lte: ['$stock', 10] }, then: 'Critical' },
                { case: { $lte: ['$stock', 50] }, then: 'Low' },
                { case: { $lte: ['$stock', 200] }, then: 'Medium' }
              ],
              default: 'High'
            }
          },
          estimatedDaysUntilStockout: {
            $cond: {
              if: { $gt: [{ $size: '$sales' }, 0] },
              then: {
                $round: [
                  { $divide: ['$stock', { $divide: [{ $arrayElemAt: ['$sales.totalSold', 0] }, 30] }] },
                  0
                ]
              },
              else: null
            }
          }
        }
      },
      { $sort: { estimatedDaysUntilStockout: 1 } },
      { $limit: 50 }
    ]);
    
    res.json({ success: true, data: result, count: result.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== DATA INITIALIZATION ENDPOINT ====================
app.post('/api/init-data', async (req, res) => {
  try {
    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({})
    ]);
    
    // Generate new data
    await generateUsers();
    await generateProducts();
    await generateOrders();
    await generateReviews();
    
    res.json({ 
      success: true, 
      message: 'Data initialized successfully',
      counts: {
        users: await User.countDocuments(),
        products: await Product.countDocuments(),
        orders: await Order.countDocuments(),
        reviews: await Review.countDocuments()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== SERVER ====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 E-commerce Backend running on port ${PORT}`);
  console.log(`📊 Aggregation endpoints available:`);
  console.log(`   GET /api/analytics/revenue-by-category`);
  console.log(`   GET /api/analytics/top-products`);
  console.log(`   GET /api/analytics/customer-lifetime-value`);
  console.log(`   GET /api/analytics/geographic-distribution`);
  console.log(`   GET /api/analytics/product-review-analysis`);
  console.log(`   GET /api/analytics/monthly-sales-trend`);
  console.log(`   GET /api/analytics/customer-segmentation`);
  console.log(`   GET /api/analytics/inventory-analysis`);
  console.log(`   POST /api/init-data - Initialize sample data`);
});