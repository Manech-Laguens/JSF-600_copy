import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true, // fait en sorte que les espaces au debut/à la fin s'enlevenet
    minlength: 3
  },
  name: {
    type: String,
    required: true,
  },
  lastname: {
    type: String,
    required: true,
  },  
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  status: {
    type: String,
    enum: ['online', 'offline'],
    default: 'offline'
  },
  timestamp_creation: {
    type: Date,
    default: Date.now
  }
});

//On tri les donnés dans l'ordre alphabetique par username pour les recherches
userSchema.index({ username: 1 });

export default mongoose.model('User', userSchema);