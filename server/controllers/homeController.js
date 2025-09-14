const Category = require('../models/Category');
const Product = require('../models/Product');
const Banner = require('../models/Banner');

const getHomeData = async (req, res) => {
    try {
        const categories = await Category.find({ isActive: true })
            .select('name image description')
            .sort({ createdAt: -1 })
            .limit(8);

        const featuredProducts = await Product.find({
            isActive: true
        })
            .select('_id name price image category description')
            .sort({ createdAt: -1 })
            .limit(8);

        const banners = await Banner.find({
            isActive: true,
            startDate: { $lte: new Date() },
            endDate: { $gte: new Date() }
        })
            .select('title description image link')
            .sort({ order: 1, startDate: -1 })
            .limit(5);

        res.json({
            categories,
            featuredProducts,
            banners
        });
    } catch (error) {
        console.error('Error fetching home data:', error);
        res.status(500).json({ message: 'Error fetching home data' });
    }
};

module.exports = {
    getHomeData
}; 