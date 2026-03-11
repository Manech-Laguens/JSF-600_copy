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
} from '@nestjs/common';
import { ServerService } from './server.service';
import { CreateServerDto } from './dto/create-server.dto';
import {
  JoinServerDto,
  KickMemberDto,
  BanMemberDto,
  UpdateMemberRoleDto,
  UpdateServerDto,
} from './dto/update-server.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

// import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // À décommenter quand vous aurez le guard

@Controller('servers')
@UseGuards(JwtAuthGuard)
export class ServerController {
  constructor(private readonly serverService: ServerService) {}

  // POST /servers - Create a new server
  @Post()
  async create(@Body() createServerDto: CreateServerDto, @Request() req) {
    // req.user?.userId = Si req.user est undefined/null → retourne undefined (pas d'erreur)
    // req.user.userId = Si req.user est undefined/null → ERREUR : "Cannot read property 'userId' of undefined"
    // .toString() parce que les verif sont en string
    const userId = req.user?.userId.toString();
    return await this.serverService.create(createServerDto, userId);
  }

  // GET /servers - List user's servers
  @Get()
  async findAll(@Request() req) {
    const userId = req.user?.userId;
    return await this.serverService.findUserServers(userId);
  }

  // GET /servers/:id - Obtenir les détails d'un serveur
  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.serverService.findOne(id, userId);
  }

  // PUT /servers/{id} - Update server
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateServerDto: UpdateServerDto,
    @Request() req,
  ) {
    const userId = req.user?.userId.toString();
    return await this.serverService.update(id, updateServerDto, userId);
  }

  // DELETE /servers/{id} - Delete server
  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.serverService.remove(id, userId);
  }

  // POST /servers/{id}/join - Join a server
  @Post(':id/join')
  async joinById(
    @Param('id') id: string,
    @Body() joinServerDto: JoinServerDto,
    @Request() req,
  ) {
    const userId = req.user?.userId.toString();
    return await this.serverService.join(joinServerDto.inviteCode, userId);
  }

  // DELETE /servers/{id}/leave - Leave a server
  @Delete(':id/leave')
  async leave(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.serverService.leave(id, userId);
  }

  // GET /servers/{id}/members - List server members
  @Get(':id/members')
  async getMembers(@Param('id') id: string, @Request() req) {
    const userId = req.user?.userId.toString();
    return await this.serverService.getMembers(id, userId);
  }

  // PUT /servers/{id}/members/:userId - Update member role
  @Put(':id/members/:memberId')
  async updateMemberRole(
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @Body() updateMemberRoleDto: UpdateMemberRoleDto,
    @Request() req,
  ) {
    const userId = req.user?.userId.toString();
    return await this.serverService.updateMemberRole(
      id,
      memberId,
      updateMemberRoleDto,
      userId,
    );
  }
  // kickage de membre et admin
  @Put('kick/:id/members/kick')
  async kickMember(
    @Param('id') serverId: string,
    @Body() KickDto: KickMemberDto,
    @Request() req,
  ) {
    // console.log('BODY reçus: ', KickDto);
    const requesterId = req.user.userId;
    const targetId = KickDto.userId;

    return await this.serverService.kickMember(serverId, targetId, requesterId);
  }

  @Put('ban/:id/members/ban')
  async banMember(
    @Param('id') serverId: string,
    @Body() banDto: BanMemberDto,
    @Request() req,
  ) {
    const requesterId = req.user.userId;
    const targetId = banDto.userId;
    const duration = banDto.duration;

    return await this.serverService.banMember(
      serverId,
      targetId,
      requesterId,
      duration,
    );
  }
}
