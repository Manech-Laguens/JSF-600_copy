// Export centralisé de tous les modèles
import User from './user.js';
import Server from './chat_server.js';
import Channel from './channel.js';
import Message from './messages.js';

export {
  User,
  Server,
  Channel,
  Message
};

// Export par défaut pour import simplifié
export default {
  User,
  Server,
  Channel,
  Message
};