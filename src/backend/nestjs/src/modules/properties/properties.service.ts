import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from './entities/property.entity';
import { CreatePropertyDto, UpdatePropertyDto, PropertyQueryDto } from './dto/property.dto';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(Property)
    private propertiesRepository: Repository<Property>,
  ) {}

  async create(userId: string, createPropertyDto: CreatePropertyDto): Promise<Property> {
    const property = this.propertiesRepository.create({
      ...createPropertyDto,
      userId,
    });
    return this.propertiesRepository.save(property);
  }

  async findAll(userId: string, query: PropertyQueryDto): Promise<{ data: Property[]; total: number }> {
    const { page = 1, limit = 10, province, city, district, status, isFavorite, keyword } = query;

    const queryBuilder = this.propertiesRepository.createQueryBuilder('property')
      .where('property.userId = :userId', { userId })
      .andWhere('property.isArchived = :isArchived', { isArchived: false });

    if (province) {
      queryBuilder.andWhere('property.province = :province', { province });
    }
    if (city) {
      queryBuilder.andWhere('property.city = :city', { city });
    }
    if (district) {
      queryBuilder.andWhere('property.district = :district', { district });
    }
    if (status) {
      queryBuilder.andWhere('property.status = :status', { status });
    }
    if (isFavorite !== undefined) {
      queryBuilder.andWhere('property.isFavorite = :isFavorite', { isFavorite: isFavorite === 'true' });
    }
    if (keyword) {
      queryBuilder.andWhere('(property.title LIKE :keyword OR property.address LIKE :keyword)', 
        { keyword: `%${keyword}%` });
    }

    queryBuilder.orderBy('property.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async findOne(id: string, userId: string): Promise<Property> {
    const property = await this.propertiesRepository.findOne({
      where: { id, userId },
      relations: ['user'],
    });
    if (!property) {
      throw new NotFoundException('房产不存在');
    }
    return property;
  }

  async update(id: string, userId: string, updatePropertyDto: UpdatePropertyDto): Promise<Property> {
    const property = await this.findOne(id, userId);
    Object.assign(property, updatePropertyDto);
    return this.propertiesRepository.save(property);
  }

  async remove(id: string, userId: string): Promise<void> {
    const property = await this.findOne(id, userId);
    await this.propertiesRepository.remove(property);
  }

  async archive(id: string, userId: string): Promise<Property> {
    const property = await this.findOne(id, userId);
    property.isArchived = true;
    return this.propertiesRepository.save(property);
  }

  async toggleFavorite(id: string, userId: string): Promise<Property> {
    const property = await this.findOne(id, userId);
    property.isFavorite = !property.isFavorite;
    return this.propertiesRepository.save(property);
  }

  async getFavoriteProperties(userId: string): Promise<Property[]> {
    return this.propertiesRepository.find({
      where: { userId, isFavorite: true, isArchived: false },
      order: { createdAt: 'DESC' },
    });
  }

  async getArchivedProperties(userId: string): Promise<Property[]> {
    return this.propertiesRepository.find({
      where: { userId, isArchived: true },
      order: { updatedAt: 'DESC' },
    });
  }
}
