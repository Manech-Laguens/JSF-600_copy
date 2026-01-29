import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User, Server, Channel, Message } from './models/index.js';

// Charger les variables d'environnement
dotenv.config({ path: '../config_db.env' });

// Test des modèles
async function testModels() {
  try {
    console.log('🔍 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB\n');

    // ==========================================
    // TEST 1: Créer un utilisateur
    // ==========================================
    console.log('📝 TEST 1: Création d\'un utilisateur');
    const testUser = new User({
      username: 'test_user',
      name: 'Jean',
      lastname: 'Dupont',
      email: 'test@example.com',
      password: 'password123'
    });
    await testUser.save();
    console.log('✅ Utilisateur créé:', testUser.username);
    console.log('   Nom complet:', testUser.name, testUser.lastname);
    console.log('   Email:', testUser.email);
    console.log('   Status:', testUser.status);
    console.log('   ID:', testUser._id, '\n');

    // ==========================================
    // TEST 2: Créer un serveur
    // ==========================================
    console.log('📝 TEST 2: Création d\'un serveur');
    const testServer = new Server({
      name: 'Test Server',
      owner: testUser._id,
      admins: testUser._id, // L'owner est aussi admin
      members: [testUser._id] // L'owner est aussi membre
    });
    await testServer.save();
    console.log('✅ Serveur créé:', testServer.name);
    console.log('   Owner ID:', testServer.owner);
    console.log('   Membres:', testServer.members.length);
    console.log('   ID:', testServer._id, '\n');

    // ==========================================
    // TEST 3: Créer un channel
    // ==========================================
    console.log('📝 TEST 3: Création d\'un channel');
    const testChannel = new Channel({
      name: 'général',
      server: testServer._id
    });
    await testChannel.save();
    console.log('✅ Channel créé:', testChannel.name);
    console.log('   Serveur ID:', testChannel.server);
    console.log('   ID:', testChannel._id);
    
    // Ajouter le channel au serveur
    testServer.channels.push(testChannel._id);
    await testServer.save();
    console.log('✅ Channel ajouté au serveur\n');

    // ==========================================
    // TEST 4: Créer un message
    // ==========================================
    console.log('📝 TEST 4: Création d\'un message');
    const testMessage = new Message({
      content: 'Bonjour ! Ceci est un message de test 👋',
      author: testUser._id,
      channel: testChannel._id
    });
    await testMessage.save();
    console.log('✅ Message créé:', testMessage.content);
    console.log('   Auteur ID:', testMessage.author);
    console.log('   Channel ID:', testMessage.channel);
    console.log('   Date:', testMessage.timestamp_creation, '\n');

    // ==========================================
    // TEST 5: Requêtes avec population
    // ==========================================
    console.log('📝 TEST 5: Requêtes avec population');
    
    // Récupérer le serveur avec l'owner et les membres
    const populatedServer = await Server.findById(testServer._id)
      .populate('owner', 'username name lastname email')
      .populate('members', 'username status');
    console.log('✅ Serveur avec owner:');
    console.log('   Nom serveur:', populatedServer.name);
    console.log('   Owner:', populatedServer.owner.username);
    console.log('   Owner nom complet:', populatedServer.owner.name, populatedServer.owner.lastname);
    console.log('   Membres:', populatedServer.members.length, '\n');
    
    // Récupérer les messages d'un channel avec l'auteur
    const messages = await Message.find({ channel: testChannel._id })
      .populate('author', 'username name lastname')
      .sort({ timestamp_creation: -1 });
    console.log('✅ Messages du channel:');
    console.log('   Total:', messages.length);
    if (messages.length > 0) {
      console.log('   Premier message:', messages[0].content);
      console.log('   Auteur:', messages[0].author.username, '\n');
    }

    // Récupérer un channel avec son serveur
    const populatedChannel = await Channel.findById(testChannel._id)
      .populate('server', 'name owner');
    console.log('✅ Channel avec serveur:');
    console.log('   Channel:', populatedChannel.name);
    console.log('   Serveur:', populatedChannel.server.name, '\n');

    // ==========================================
    // TEST 6: Requêtes de recherche
    // ==========================================
    console.log('📝 TEST 6: Requêtes de recherche');
    
    // Trouver tous les serveurs d'un utilisateur
    const userServers = await Server.find({ members: testUser._id });
    console.log('✅ Serveurs de l\'utilisateur:', userServers.length);
    
    // Trouver tous les channels d'un serveur
    const serverChannels = await Channel.find({ server: testServer._id });
    console.log('✅ Channels du serveur:', serverChannels.length);
    
    // Compter les messages d'un utilisateur
    const messageCount = await Message.countDocuments({ author: testUser._id });
    console.log('✅ Messages de l\'utilisateur:', messageCount, '\n');

    // ==========================================
    // TEST 7: Mettre à jour un utilisateur
    // ==========================================
    console.log('📝 TEST 7: Mise à jour du statut utilisateur');
    testUser.status = 'online';
    await testUser.save();
    console.log('✅ Statut mis à jour:', testUser.status, '\n');

    // ==========================================
    // TEST 8: Nettoyage
    // ==========================================
    console.log('🧹 Nettoyage des données de test...');
    await Message.deleteMany({ author: testUser._id });
    console.log('   ✓ Messages supprimés');
    
    await Channel.deleteMany({ server: testServer._id });
    console.log('   ✓ Channels supprimés');
    
    await Server.deleteMany({ _id: testServer._id });
    console.log('   ✓ Serveur supprimé');
    
    await User.deleteMany({ username: 'test_user' });
    console.log('   ✓ Utilisateur supprimé\n');

    console.log('╔═══════════════════════════════════════╗');
    console.log('║  🎉 TOUS LES TESTS SONT PASSÉS ! 🎉   ║');
    console.log('╚═══════════════════════════════════════╝');
    console.log('\n✅ Les modèles Mongoose fonctionnent correctement');
    console.log('✅ La connexion à MongoDB est établie');
    console.log('✅ Les opérations CRUD fonctionnent');
    console.log('✅ Les relations entre modèles fonctionnent');
    
  } catch (error) {
    console.error('\n❌ ERREUR PENDANT LES TESTS');
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('Message:', error.message);
    console.error('\nDétails complets:');
    console.error(error);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // Afficher des conseils selon l'erreur
    if (error.message.includes('MONGODB_URI')) {
      console.error('💡 Vérifiez votre fichier config_db.env');
      console.error('   → Il doit contenir: MONGODB_URI=mongodb+srv://...');
    } else if (error.message.includes('validation')) {
      console.error('💡 Erreur de validation des données');
      console.error('   → Vérifiez que tous les champs requis sont présents');
    } else if (error.message.includes('duplicate')) {
      console.error('💡 Données en double détectées');
      console.error('   → Exécutez le nettoyage ou utilisez des données uniques');
    }
    
  } finally {
    // Fermer la connexion
    await mongoose.connection.close();
    console.log('\n👋 Connexion MongoDB fermée');
    process.exit(0);
  }
}

// Lancer les tests
console.log('╔═══════════════════════════════════════╗');
console.log('║  TEST DES MODÈLES MONGOOSE - RTC APP  ║');
console.log('╚═══════════════════════════════════════╝');
console.log('📅 Date:', new Date().toLocaleString('fr-FR'));
console.log('');

testModels();