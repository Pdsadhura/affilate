const Product = require('../models/Product');

// Get all products
const getProducts = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'admin') {
      query.adminId = req.user._id;
    }
    const products = await Product.find(query);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching products', error: error.message });
  }
};

// Get single product by slugId
const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({ slugId: req.params.slugId });
    
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching product', error: error.message });
  }
};

// Create a product
const createProduct = async (req, res) => {
  try {
    const {
      slugId,
      title,
      description,
      images,
      affiliateLink,
      category,
      price,
      highlights,
      trustSignals
    } = req.body;

    const productExists = await Product.findOne({ slugId });

    if (productExists) {
      return res.status(400).json({ message: 'Product with this slugId already exists' });
    }

    const product = await Product.create({
      adminId: req.user._id,
      slugId,
      title,
      description,
      images,
      affiliateLink,
      category,
      price,
      highlights,
      trustSignals
    });

    if (product) {
      res.status(201).json(product);
    } else {
      res.status(400).json({ message: 'Invalid product data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error creating product', error: error.message });
  }
};

// Update a product
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slugId: req.params.slugId });

    if (product) {
      if (product.adminId.toString() !== req.user._id.toString() && req.user.role !== 'superadmin') {
        return res.status(403).json({ message: 'Not authorized to update this product' });
      }

      product.title = req.body.title || product.title;
      product.description = req.body.description || product.description;
      product.images = req.body.images || product.images;
      product.affiliateLink = req.body.affiliateLink || product.affiliateLink;
      product.category = req.body.category || product.category;
      product.price = req.body.price !== undefined ? req.body.price : product.price;
      product.highlights = req.body.highlights || product.highlights;
      product.trustSignals = req.body.trustSignals || product.trustSignals;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error updating product', error: error.message });
  }
};

// Delete a product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slugId: req.params.slugId });

    if (product) {
      if (product.adminId.toString() !== req.user._id.toString() && req.user.role !== 'superadmin') {
        return res.status(403).json({ message: 'Not authorized to delete this product' });
      }

      await Product.deleteOne({ slugId: req.params.slugId });
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting product', error: error.message });
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
