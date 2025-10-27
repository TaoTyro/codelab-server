import mongoose from "mongoose";

// Define what a "user" looks like in our database
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,          // must always have a name
  },
  email: {
    type: String,
    required: true,          // must always have an email
    unique: true,            // no two users can have same email
  },
  password: {
    type: String,
    required: true,          // must have password (we’ll hash it later)
  },
}, { timestamps: true });     // automatically creates createdAt & updatedAt

// Hash the password before saving
userSchema.pre('save', async function (next) {
  // Only hash if password is new or modified
  if (!this.isModified('password')) return next();

  try {
    // Generate a salt
    const salt = await bcrypt.genSalt(10);

    // Hash the password using the salt
    this.password = await bcrypt.hash(this.password, salt);

    next();
  } catch (err) {
    next(err);
  }
});

// Compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Turn the schema into a real MongoDB model (like a class)
const User = mongoose.model("User", userSchema);

export default User;
