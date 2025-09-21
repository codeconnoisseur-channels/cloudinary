const userModel = require("../models/userModel");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

exports.createUser = async (req, res) => {
  try {
    const { fullname, email, gender } = req.body;
    const file = req.file;
    const userExists = await userModel.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({
        message: "User already registered",
      });
    }

    //Upload the file to cloudinary
    const uploadResult = await cloudinary.uploader.upload(file.path);
    //Delete the local file after uploading to cloudinary
    fs.unlinkSync(file.path);

    const image = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
    };
    //Create an instance of the user object
    const user = new userModel({
      fullname,
      email: email.toLowerCase(),
      gender,
      profilePicture: image,
    });

    //Save the changes to the database
    await user.save();

    //Send a success response message
    res.status(201).json({
      message: "User registered successfully",
      data: user,
    });
  } catch (err) {
    fs.unlinkSync(req.file.path);
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.allUsers = async (req, res) => {
  try {
    const users = await userModel.find();
    res.status(200).json({
      message: "All users gotten successfully",
      data: users,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.oneUser = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await userModel.findById(id);
    res.status(200).json({
      message: "User found",
      data: user,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { fullname, email, gender } = req.body;
  const file = req.file;

  try {
    const user = await userModel.findById(id);
    if (!user) {
      if (file) fs.unlinkSync(file.path);
      return res.status(404).json({ message: "User not found" });
    }

    const oldPublicId = user.profilePicture?.publicId;

    const data = {
      fullname: fullname || user.fullname,
      email: email ? email.toLowerCase() : user.email,
      gender: gender || user.gender,
      profilePicture: user.profilePicture,
    };

    if (file) {
      const uploadResult = await cloudinary.uploader.upload(file.path);

      const image = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };

      if (oldPublicId) {
        await cloudinary.uploader.destroy(oldPublicId);
      }

      data.profilePicture = image;
      fs.unlinkSync(file.path);
    }

    const updatedUser = await userModel.findByIdAndUpdate(id, data, {
      new: true,
    });
    //Send a success response
    res.status(200).json({
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    if (file) fs.unlinkSync(file.path);
    res.status(500).json({ message: error.message });
  }
};

exports.exports.deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await userModel.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    await cloudinary.uploader.destroy(user.profilePicture.publicId);
    //Send a success response
    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
