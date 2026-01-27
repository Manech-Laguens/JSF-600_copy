import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  channel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel',
    required: true
  },
  //chaque channel est déjà attaché à un serveur spécifique --> pas besoin de remettre le serveur
  timestamp_creation: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Message', messageSchema);