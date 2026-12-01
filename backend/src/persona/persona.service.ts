import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';
import { Persona } from './entities/persona.entity';

@Injectable()
export class PersonaService {
  constructor(
    @InjectRepository(Persona)
    private readonly personaRepository: Repository<Persona>,
  ) {}

  async create(createPersonaDto: CreatePersonaDto) {
    const existente = await this.personaRepository.findOne({
      where: {
        identificacion: createPersonaDto.identificacion,
      },
    });

    if (existente) {
      throw new ConflictException(
        'Ya existe una persona con esa identificación',
      );
    }

    const persona = this.personaRepository.create(createPersonaDto);
    return this.personaRepository.save(persona);
  }

  findAll() {
    return this.personaRepository.find();
  }

  async findOne(id: string) {
    const persona = await this.personaRepository.findOne({
      where: { id_persona: id },
    });

    if (!persona) {
      throw new NotFoundException('Persona no encontrada');
    }

    return persona;
  }

  async update(id: string, updatePersonaDto: UpdatePersonaDto) {
    const persona = await this.findOne(id);

    Object.assign(persona, updatePersonaDto);

    return this.personaRepository.save(persona);
  }

  async remove(id: string) {
    const persona = await this.findOne(id);

    await this.personaRepository.remove(persona);

    return {
      mensaje: 'Persona eliminada correctamente',
    };
  }
}
