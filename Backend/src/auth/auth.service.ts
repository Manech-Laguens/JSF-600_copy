import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose'; // Permet l'acces au modele MongoDB
import { Model } from 'mongoose'; // definit les fonctions disponibles
import { BetterAuthOptions } from 'better-auth';

import { User, UserDocument } from './user.schema';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

// Tout les fonctions sont asynchrones simplement parce que les opérations avec MongoDB sont asynchrones.
// On peut raisonner en disant que ça prend du temps d'interroger un db du coup les fonctions definis pour l'interroger sont construit pour ne pas couper le fonctionnement du programme et de ce fait il est async

@Injectable() // peut être injectée dans d'autres classes et sera instancé une seule fois
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @Inject('BETTER_AUTH')
    private betterAuth: ReturnType<typeof import('better-auth').betterAuth>,
  ) {}
  async register(registerAuthDto: RegisterAuthDto) {
    console.log('🔐 Service RegisterAuth appelé (auth.service.ts)');

    const { email, username, name, birthDate, password } = registerAuthDto;

    try {
      // Better Auth va gérer automatiquement :
      // - Le hachage du mot de passe
      // - La validation de l'email
      // - La création de l'utilisateur
      const result = await this.betterAuth.api.signUpEmail({
        body: {
          email,
          password,
          name,
          // Les champs custom doivent être ajoutés via les plugins Better Auth
        },
      });

      if (!result) {
        throw new ConflictException('Erreur lors de la création du compte');
      }

      // Créer l'entrée dans votre schéma personnalisé avec les champs supplémentaires
      const newUser = new this.userModel({
        email,
        username,
        name,
        password, // Better Auth stocke déjà le hash, mais vous gardez votre schéma
        birthDate,
        status: 'offline',
      });

      await newUser.save();

      return {
        message: 'Inscription réussie',
        user: {
          id: newUser._id,
          email: newUser.email,
          username: newUser.username,
          name: newUser.name,
        },
      };
    } catch (error) {
      if (error.message?.includes('already exists')) {
        throw new ConflictException('Cet email est déjà utilisé');
      }
      throw error;
    }
  }

  async getMe(id: string) {
    console.log('Service GetMe (auth.service)');

    // select() est utilisé pour inclure/exclure des segments d'un document qui sera affiché
    // .select('-password') = NE PAS renvoyer le mot de passe dans la réponse
    const user = await this.userModel.findById(id).select('-password');

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    console.log('getMe réussi (auth.service)');

    return user;
  }

  async findAll() {
    console.log('findAll - utilisateurs appelé (auth.service.ts)');
    // find() retourne un cursor (https://www.mongodb.com/docs/manual/core/cursors/#std-label-cursors)
    return await this.userModel.find().select('-password');
  }

  async findOne(id: string) {
    console.log('findOne - utilisateurs appelé (auth.service.ts)');
    const user = await this.userModel.findById(id).select('-password');
    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }
    return user;
  }
  // À IMPLEMENTER SI ON A UN PAGE POUR LE FAIRE
  update(id: string) {
    return `This action updates a #${id} auth`;
  }

  async updateStatus(id: string, status: string) {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    user.status = status;
    await user.save();

    return 'Succes';
  }

  async remove(id: string) {
    // findByIdAndDelete() retourne le document trouvé (s'il est trouvé) et il l'efface
    const result = await this.userModel.findByIdAndDelete(id);
    if (!result) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }
    console.log(
      'Utilisateur suivant en cours de supression (auth.service):',
      result,
    );
    return 'Utilisateur supprimé avec succès';
  }
}
