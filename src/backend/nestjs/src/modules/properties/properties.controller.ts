import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto, UpdatePropertyDto, PropertyQueryDto } from './dto/property.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('properties')
@UseGuards(JwtAuthGuard)
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  create(@Request() req, @Body() createPropertyDto: CreatePropertyDto) {
    return this.propertiesService.create(req.user.id, createPropertyDto);
  }

  @Get()
  findAll(@Request() req, @Query() query: PropertyQueryDto) {
    return this.propertiesService.findAll(req.user.id, query);
  }

  @Get('favorites')
  getFavorites(@Request() req) {
    return this.propertiesService.getFavoriteProperties(req.user.id);
  }

  @Get('archived')
  getArchived(@Request() req) {
    return this.propertiesService.getArchivedProperties(req.user.id);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.propertiesService.findOne(id, req.user.id);
  }

  @Put(':id')
  update(@Request() req, @Param('id') id: string, @Body() updatePropertyDto: UpdatePropertyDto) {
    return this.propertiesService.update(id, req.user.id, updatePropertyDto);
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    return this.propertiesService.remove(id, req.user.id);
  }

  @Put(':id/archive')
  archive(@Request() req, @Param('id') id: string) {
    return this.propertiesService.archive(id, req.user.id);
  }

  @Put(':id/favorite')
  toggleFavorite(@Request() req, @Param('id') id: string) {
    return this.propertiesService.toggleFavorite(id, req.user.id);
  }
}
