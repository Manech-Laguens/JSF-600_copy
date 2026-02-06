import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Request,
  UseGuards,
  Query,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessageDto } from './messages.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

// ===================================================================
// CONTRÔLEUR POUR LES ROUTES /channels/{channelId}/messages
// ===================================================================
@Controller('channels/:channelId/messages')
@UseGuards(JwtAuthGuard)
export class ChannelMessagesController {
  constructor(private readonly messagesService: MessagesService) {}
  // !!!!!! À DEPLACER DANS LES MESSAGES PLUS TARD !!!!!!
  //################# Banword #################
  //### Notre module de ban words partie chargement et mise en memoire du fichier
  // cette fonctionnalité recuperer un fichier de mot trés trés vilain, la met en memoire , et via le regex controle le text envoyé par l utilisateur.
  // on remplace le mots par des *** si match avec x * sur la longueur du mot
  private banWords: string[] = [];

  //onModuleInit() {
  //  try {
  //    const filePath = path.resolve(process.cwd(), 'Mots_Vilain.txt');
  //    const content = fs.readFileSync(filePath, 'utf-8');
  //    this.banWords = content
  //      .split('\n')
  //      .map((word) => word.trim())
  //      .filter((word) => word.length > 0);
  //    console.log('Dans fonction banword de channel service');
  //  } catch (err) {
  //    console.error('Erreur dans channels.service pour le banword');
  //  }
  //}
  //
  //private filterBadWords(text: string): string {
  //  let filterText = text;
  //
  //  this.banWords.forEach((word) => {
  //    const regex = new RegExp(`\\b${word}\\b`, 'gi');
  //    filterText = filterText.replace(regex, (match) =>
  //      '*'.repeat(match.length),
  //    );
  //  });
  //  return filterText;
  //}

  // POST /channels/{channelId}/messages - Envoyer un message
  //@Post()
  //async create(
  //  @Param('channelId') channelId: string,
  //  @Body() createMessageDto: MessageDto,
  //  @Request() req,
  //) {
  //  const userId = req.user?.userId.toString();
  //  return await this.messagesService.create(
  //    channelId,
  //    createMessageDto,
  //    userId,
  //  );
  //}

  // GET /channels/{channelId}/messages - Récupérer l'historique
  //@Get()
  //async findAll(
  //  @Param('channelId') channelId: string,
  //  @Query('limit') limit?: string,
  //  @Query('before') before?: string,
  //  @Request() req?,
  //) {
  //  const userId = req.user?.userId.toString();
  //  const limitNum = limit ? parseInt(limit, 10) : 50;
  //  return await this.messagesService.findAllByChannel(
  //    channelId,
  //    userId,
  //    limitNum,
  //    before,
  //  );
  //}
}

// ===================================================================
// CONTRÔLEUR POUR LES ROUTES /messages/{id}
// ===================================================================
@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  //// DELETE /messages/{id} - Supprimer un message
  //@Delete(':id')
  //async remove(@Param('id') id: string, @Request() req) {
  //  const userId = req.user?.userId.toString();
  //  return await this.messagesService.remove(id, userId);
  //}
}
