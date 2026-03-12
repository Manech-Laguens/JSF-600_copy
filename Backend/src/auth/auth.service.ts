import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose'; // Permet l'acces au modele MongoDB
import { Model } from 'mongoose'; // definit les fonctions disponibles
import * as bcrypt from 'bcrypt';

import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { User, UserDocument } from './user.schema';
import { JwtService } from '@nestjs/jwt';

// Tout les fonctions sont asynchrones simplement parce que les opérations avec MongoDB sont asynchrones.
// On peut raisonner en disant que ça prend du temps d'interroger un db du coup les fonctions definis pour l'interroger sont construit pour ne pas couper le fonctionnement du programme et de ce fait il est async

@Injectable() // peut être injectée dans d'autres classes et sera instancé une seule fois
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}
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

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new this.userModel({
      email,
      username,
      name,
      password: hashedPassword,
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

    const user = await this.userModel.findOne({ email }); // findOne retourne un document (la ligne dans le tableau)
    if (!user) {
      throw new UnauthorizedException(
        "Il n'y a pas de compte avec cet adresse mail",
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Mot de passe incorrect');
    }

    // rend l'utilisateur online directement mais à voir si on met en place le changement manuel des status qui ecrase tout changement une fois changé manuellement
    user.status = 'online';
    await user.save();

    const token = this.jwtService.sign({
      userId: user._id.toString(),
      email: user.email,
    });
    console.log(token, '(auth.service)');
    return token;
  }

  // Ce fonction n'est implementé nulle part car on n'a pas de bouton logout actuellement
  // il faut faire en sorte qu'il se declanche automatiquement quand on ferme le fenetre
  async logout(userId) {
    console.log('Service Logout (auth.service)');

    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    user.status = 'offline';
    await user.save();

    console.log('status est offline');

    return 'Succes';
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

  async updateAvatar(userId: string, avatar: string) {
    if (avatar && avatar.length > 1_400_000) {
      throw new BadRequestException('Image trop lourde (max 1MB)');
    }
    await this.userModel.findByIdAndUpdate(userId, { avatar });
    return 'image updated';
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
