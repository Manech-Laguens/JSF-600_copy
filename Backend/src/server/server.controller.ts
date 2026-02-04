/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/await-thenable */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Request,
} from '@nestjs/common';
import { ServerService } from './server.service';
import { CreateServerDto } from './dto/create-server.dto';
import {
  JoinServerDto,
  UpdateMemberRoleDto,
  UpdateServerDto,
} from './dto/update-server.dto';

// import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // À décommenter quand vous aurez le guard

@Controller('servers')
// @UseGuards(JwtAuthGuard) // À décommenter pour protéger toutes les routes
export class ServerController {
  constructor(private readonly serverService: ServerService) {}

  // POST /servers - Create a new server
  @Post()
  async create(@Body() createServerDto: CreateServerDto, @Request() req) {
    // req.user?.id = Si req.user est undefined/null → retourne undefined (pas d'erreur)
    // req.user.id = Si req.user est undefined/null → ERREUR : "Cannot read property 'userId' of undefined"
    const userId = req.user?.id;
    return await this.serverService.create(createServerDto, userId);
  }

  //// GET /servers - List user's servers
  //@Get()
  //async findAll(@Request() req) {
  //  const userId = req.user?.id;
  //  return await this.serverService.findUsersServers(userId);
  //}

  // GET /servers/:id - Obtenir les détails d'un serveur
  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const userId = req.user?.id;
    return await this.serverService.findOne(id, userId);
  }

  // PUT /servers/{id} - Update server
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateServerDto: UpdateServerDto,
    @Request() req,
  ) {
    const userId = req.user?.id;
    return await this.serverService.update(id, updateServerDto, userId);
  }

  // DELETE /servers/{id} - Delete server
  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const userId = req.user?.id;
    return await this.serverService.remove(id, userId);
  }

  // POST /servers/{id}/join - Join a server
  @Post(':id/join')
  async joinById(
    @Param('id') id: string,
    @Body() joinServerDto: JoinServerDto,
    @Request() req,
  ) {
    const userId = req.user?.id;
    return await this.serverService.join(joinServerDto.inviteCode, userId);
  }

  // DELETE /servers/{id}/leave - Leave a server
  @Delete(':id/leave')
  async leave(@Param('id') id: string, @Request() req) {
    const userId = req.user?.id;
    return await this.serverService.leave(id, userId);
  }

  // GET /servers/{id}/members - List server members
  @Get(':id/members')
  async getMembers(@Param('id') id: string, @Request() req) {
    const userId = req.user?.id;
    return await this.serverService.getMembers(id, userId);
  }

  // PUT /servers/{id}/members/:userId - Update member role
  @Put(':id/members/:memberId')
  async updateMemberRole(
    @Param('id') id: string,
    @Param('memberId') memberId: string, //pas sur qu'on puisse l'avoir en param, à voir avec le config du front pour modifier ça à body
    @Body() updateMemberRoleDto: UpdateMemberRoleDto,
    @Request() req,
  ) {
    const userId = req.user?.id;
    return await this.serverService.updateMemberRole(
      id,
      memberId,
      updateMemberRoleDto,
      userId,
    );
  }
}
