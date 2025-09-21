const productModel = require("../models/productModel");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

exports.addProduct = async (req, res) => {
  try {
    const { name, description, price } = req.body;
    const files = req.files;

    const imageDetails = [];

    for (const image of files) {
      const uploadResult = await cloudinary.uploader.upload(image.path);
      const fileInfo = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
      imageDetails.push(fileInfo);
      fs.unlinkSync(image.path);
    }

    const product = new productModel({
      name,
      description,
      price,
      images: imageDetails,
    });

    await product.save();

    //Send a success response
    res.status(201).json({
      message: "Product added successfully",
      data: product,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const products = await productModel.find();
    res.status(200).json({
      message: "Products retrieved successfully",
      data: products,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getOneProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productModel.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product retrieved successfully",
      data: product,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price } = req.body;
    const files = req.files;

    const product = await productModel.findById(id);
    if (!product) {
      // clean files if product doesn't exist
      for (const file of files) {
        fs.unlinkSync(file.path);
      }
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const oldPublicIds = product.images?.map((el) => el.publicId);

    const newImages = [];
    for (const file of files) {
      const uploadResult = await cloudinary.uploader.upload(file.path);

      const image = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };

      newImages.push(image);
      //delete files locally
      fs.unlinkSync(file.path);
    }

    const data = {
      name: name || product.name,
      description: description || product.description,
      price: price || product.price,
      images: newImages,
    };

    const updatedProduct = await productModel.findByIdAndUpdate(id, data, {
      new: true,
    });

    // delete old Cloudinary images only if replaced
    if (newImages.length > 0) {
      for (const publicId of oldPublicIds) {
        await cloudinary.uploader.destroy(publicId);
      }
    }

    return res.status(200).json({
      message: "Product updated successfully",
      data: updatedProduct,
    });
  } catch (err) {
    // If there is an error, local files should be deleted
    if (files) {
      for (const file of files) {
        fs.unlinkSync(file.path);
      }
    }
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await productModel.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Delete images from Cloudinary
    const publicIds = deletedProduct.images?.map((img) => img.publicId) || [];
    if (publicIds.length > 0) {
      await cloudinary.uploader.destroy(publicId);
    }

    res.status(200).json({
      message: "Product deleted successfully",
      data: deletedProduct,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
