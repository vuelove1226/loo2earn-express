const { where } = require('sequelize');
const db = require('../models');
const Product = db.Product;

exports.createProduct = async (req, res) => {
  const { title, description } = req.body;
  try {
    const newProduct = await Product.create({
      title,
      description,
      user_id: req.user.id
    });
    return res.status(201).json({
      status: 'success',
      msg: 'Product created successfully.',
      data: newProduct
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'error',
      msg: 'Internal server error.',
      errors: error.message
    });
  }
};

exports.getProducts = async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      status: 'false',
      msg: 'Unauthorized'
    });
  }
  const { q } = req.query;

  const limit = parseInt(req.query.limit) || 6;
  const offset = parseInt((req.query.page - 1) * 6) || 0;

  try {
    const products = await Product.findAll({
      where: q
        ? {
            user_id: `${req.user.id}`,
            [db.Sequelize.Op.or]: [
              { title: { [db.Sequelize.Op.like]: `%${q}%` } },
              { description: { [db.Sequelize.Op.like]: `%${q}%` } }
            ]
          }
        : { user_id: req.user.id.toString() },
      limit: limit,
      offset: offset,
      order: [['id', 'DESC']]
    });

    const total = await Product.findAll({
      where: { user_id: req.user.id.toString() }
    });

    return res.status(200).json({
      status: 'success',
      data: products,
      newPage: req.query.q,
      meta: {
        total: total.length,
        limit,
        page: req.query.page || 1
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'error',
      msg: 'Internal server error.',
      errors: error.message
    });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        status: 'error',
        msg: 'Product not found.'
      });
    }
    return res.status(200).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'error',
      msg: 'Internal server error.',
      errors: error.message
    });
  }
};

exports.updateProduct = async (req, res) => {
  if (!req.user) {
    return res.status(404).json({
      status: 'false',
      msg: 'Unauthorized'
    });
  }
  const { id } = req.params;
  try {
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        status: 'error',
        msg: 'Product not found.'
      });
    }
    await product.update(req.body);
    return res.status(200).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'error',
      msg: 'Internal server error.',
      errors: error.message
    });
  }
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        status: 'error',
        msg: 'Product not found.'
      });
    }
    await product.destroy();
    return res.status(200).json({
      status: 'success',
      msg: 'Product deleted successfully.'
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'error',
      msg: 'Internal server error.',
      errors: error.message
    });
  }
};
