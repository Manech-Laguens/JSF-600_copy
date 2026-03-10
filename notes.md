# Préparation défense

## EXPLICATIONS SUR MONGODB

**Schéma** -> ce qui définit LA FORME – établit une cadre pour les documents (les lignes)

**Document** -> une json de donné

**Modele** -> une instance de schema.
_Les modèles sont responsables de la création et de la lecture des documents à partir de la base de données MongoDB sous-jacente._

> <https://mongoosejs.com/docs/models.html>
> <https://docs.nest-js.fr/techniques/mongodb>

---

## EXPLICATIONS SUR NEST

**les modules** : fournit des métadonnées que Nest utilise pour organiser et gérer efficacement la structure de l'application.

> Modules: <https://docs.nest-js.fr/modules>

---

## EXPLICATIONS DES FICHIERS

### Backend/src/auth

#### auth.module.ts

```typescript
@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    // ce ligne dit : dans ce module, rends disponible un modèle Mongoose (correspond au tableau en sql) basé sur UserSchema, accessible sous le nom User
    // User.name revient à dire name: "User" MAIS mieux car mise à jour automatique etc. + syntaxe donné par la site officiel
    PassportModule,
    // bibliothèque d'authentification node.js
    // le fichier strategie est là pour lui
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>("JWT_SECRET"),
        signOptions: { expiresIn: "7d" },
      }),
    }),
    // async parce qu'on attend que d'autres trucs soient dispo (ConfigService)
    // global: true permet que le cookie soit dispo partout
    // Config service : utilisé pour parser .env. On l'utilise directement dans ce fichier, d'ou l'inject interne
  ],
  controllers: [AuthController, getController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

> <https://mongoosejs.com/docs/models.html>
> <https://docs.nest-js.fr/recipes/passport>
> <https://nestjs.fr/security/authentication/>

#### jwt.strategy.ts

**_Comment vérifier un token_**

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    // fait pour empecher le programme de se planter, il n'aime pas qu'on ne traite pas le cas ou on ne recupere pas le donné comme si C'ÉTAIT PAS DÉFINI POUR LUI
    const secret = configService.get<string>("JWT_SECRET");
    if (!secret) {
      throw new Error("JWT_SECRET must be defined in environment variables");
    }

    // Le constructeur configure comment extraire et vérifier le token
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // d'apres ce config, on accepte le token depuis deux endroits pour l'extraire
        ExtractJwt.fromAuthHeaderAsBearerToken(), // crée un extractor qui cherche le token JWT dans le header authorisation avec une scheme bearer¹
        (request: Request) => {
          const token = request?.cookies?.jwt; // depuis le cookie nommé "jwt"
          return token;
        },
      ]),
      ignoreExpiration: false, // rejete les token expirés
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    return {
      userId: payload.userId,
      email: payload.email,
    };
  }
  // Appelée automatiquement par Passport après que le token est vérifié. Elle reçoit le payload décodé et retourne ce qui sera mis dans req.user
}
```

¹ Suit ce schema : Header: Authorization: Bearer < token > **ou**

- Un header HTTP — des métadonnées envoyées avec une requête ou une réponse
- Authorization — le nom du header standard pour l'authentification
- Bearer — le type d'auth
- < token > — le token jwt

> <https://www.passportjs.org/packages/passport-jwt/>

#### jwt-auth.guard.ts

```javascript
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {}
```

Tout la code se base sur `AuthGuard("jwt")` : Il dit à Passport d'utiliser la stratégie nommée 'jwt', qui correspond à `JwtStrategy`
Le 'jwt' est le nom par défaut de `PassportStrategy(Strategy)`

#### <p style="color:red"> Rélations des fichiers JWT !!</p>

```txt
Requête HTTP
     ↓
  JwtAuthGuard        ← "est-ce que cette requête est authentifiée ?"
     ↓
  Passport reçoit la requête
     ↓
  JwtStrategy         ← extrait et vérifie le token
     ↓
  validate()          ← construit l'objet user
     ↓
  req.user = { userId, email }
     ↓
  Controller exécuté
```

`jwt.strategy.ts` et `jwt-auth.guard.ts` fonctionnent ensemble pour protéger les routes : le guard déclenche la vérification, la stratégie fait le travail.
Dans tout ça, la librairie `passeport` gérer= le processus de vérification dans une maniere standardisée.
