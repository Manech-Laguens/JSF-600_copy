import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose'; //Permet l'acces au modele MongoDB
import { Model } from 'mongoose'; //definit les fonctions disponibles

import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { User, UserDocument } from './user.schema';

// Tout les fonctions sont asynchrones simplement parce que les opérations avec MongoDB sont asynchrones.
// On peut raisonner en disant que ça prend du temps d'interroger un db du coup les fonctions definis pour l'interroger sont construit pour ne pas couper le fonctionnement du programme et de ce fait il est async

@Injectable() //peut être injectée dans d'autres classes et sera instancé une seule fois
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}
  async register(registerAuthDto: RegisterAuthDto) {
    console.log(' Service RegisterAuth ok (auth.service.ts)');

    const { email, username, name, birthDate, password } = registerAuthDto;

    const existingEmail = await this.userModel.findOne({ email });
    if (existingEmail) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    const existingUsername = await this.userModel.findOne({ username });
    if (existingUsername) {
      throw new ConflictException("Ce nom d'utilisateur est déjà pris");
    }

    const newUser = new this.userModel({
      email,
      username,
      name,
      password, // à modifier avec betterauth parce que là il y a ZERO sécurtié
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
  }

  async login(loginAuthDto: LoginAuthDto) {
    console.log(loginAuthDto);
    console.log('Service LoginAuth (auth.service)');
    const { email, password } = loginAuthDto;

    const user = await this.userModel.findOne({ email }); //findOne retourne un document (la ligne dans le tableau)
    if (!user) {
      throw new UnauthorizedException(
        "Il n'y a pas de compte avec cet adresse mail",
      );
    }

    if (user.password !== password) {
      throw new UnauthorizedException('Mot de passe incorrect');
    }
    // rend l'utilisateur online directement mais à voir si on met en place le changement manuel des status
    user.status = 'online';
    await user.save();

    console.log('login réussi (auth.service)');

    return 'Success';
  }

  findAll() {
    return `This action returns all auth`;
  }

  findOne(id: number) {
    return `This action returns a #${id} auth`;
  }

  //update(id: number, updateAuthDto) {
  //  return `This action updates a #${id} auth`;
  //}

  updateStatus(id: string, status: string) {
    return `This action updates a #${id} #${status} auth`;
  }

  remove(id: number) {
    return `This action removes a #${id} auth`;
  }
}
