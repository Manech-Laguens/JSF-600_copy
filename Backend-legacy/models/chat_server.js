import mongoose from 'mongoose';

const serverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20
  },

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  admins: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  channels: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel'
  }],

  timestamp_creation: {
    type: Date,
    default: Date.now
  },
  
});

export default mongoose.model('Server', serverSchema);