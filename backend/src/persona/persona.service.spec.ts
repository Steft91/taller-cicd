import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { Persona } from './entities/persona.entity';
import { PersonaService } from './persona.service';

describe('PersonaService', () => {
  let service: PersonaService;

  let repo: {
    create: jest.Mock<(dto: CreatePersonaDto) => Persona>;
    save: jest.Mock<(persona: Persona) => Promise<Persona>>;
    find: jest.Mock<() => Promise<Persona[]>>;
    findOneBy: jest.Mock<
      (id: { id_persona: string }) => Promise<Persona | null>
    >;
    remove: jest.Mock<(persona: Persona) => Promise<Persona>>;
  };

  const ejemplo = (): Persona => ({
    id_persona: '550e8400-e29b-41d4-a716-446655440000',
    nombres: 'Stefany',
    apellidos: 'Díaz',
    identificacion: '1727590182',
    correo: 'stefany@ejemplo.com',
    telefono: '0987654321',
    estado: true,
  });

  beforeEach(async () => {
    repo = {
      create: jest.fn<(dto: CreatePersonaDto) => Persona>(),
      save: jest.fn<(persona: Persona) => Promise<Persona>>(),
      find: jest.fn<() => Promise<Persona[]>>(),
      findOneBy:
        jest.fn<(id: { id_persona: string }) => Promise<Persona | null>>(),
      remove: jest.fn<(persona: Persona) => Promise<Persona>>(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        { provide: getRepositoryToken(Persona), useValue: repo },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  it('C01: crea y guarda persona', async () => {
    // ARRANGE
    const persona = ejemplo();
    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
      telefono: persona.telefono,
      estado: persona.estado,
    };
    repo.create.mockReturnValue(persona);
    repo.save.mockResolvedValue(persona);

    // ACT
    const resultado = await service.create(dto);

    // ASSERT
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(persona);
    // Defecto temporal para comprobar que CI detecta una regresión.
    expect(resultado).toEqual({});
  });

  it('C02: lista personas cuando existen registros', async () => {
    // ARRANGE
    const personas = [ejemplo()];
    repo.find.mockResolvedValue(personas);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual(personas);
  });

  it('C03: devuelve una lista vacía cuando no existen registros', async () => {
    // ARRANGE
    repo.find.mockResolvedValue([]);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(resultado).toEqual([]);
  });

  it('C04: obtiene una persona existente por UUID', async () => {
    // ARRANGE
    const persona = ejemplo();
    repo.findOneBy.mockResolvedValue(persona);

    // ACT
    const resultado = await service.findOne(persona.id_persona);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({
      id_persona: persona.id_persona,
    });
    expect(resultado).toEqual(persona);
  });

  it('C05: actualiza una persona existente', async () => {
    // ARRANGE
    const persona = ejemplo();
    repo.findOneBy.mockResolvedValue(persona);
    repo.save.mockResolvedValue({ ...persona, telefono: '0987654321' });

    // ACT
    const resultado = await service.update(persona.id_persona, {
      telefono: '0987654321',
    });

    // ASSERT
    expect(repo.save).toHaveBeenCalledWith(persona);
    expect(resultado.telefono).toBe('0987654321');
  });

  it('C06: error save', async () => {
    // ARRANGE
    const persona = ejemplo();

    const dto: CreatePersonaDto = {
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      identificacion: persona.identificacion,
      correo: persona.correo,
    };

    repo.create.mockReturnValue(persona);
    repo.save.mockRejectedValue(new Error('Error al guardar'));

    // ACT
    const resultado = service.create(dto);

    // ASSERT
    await expect(resultado).rejects.toThrow('Error al guardar');
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(persona);
  });

  it('C07: rechaza un UUID inexistente al consultar', async () => {
    // ARRANGE
    const id = 'id-inexistente';
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.findOne(id)).rejects.toThrow(
      `Persona with ID ${id} not found`,
    );
  });

  it('C08: no actualiza una persona inexistente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(
      service.update('id-inexistente', { telefono: '0987654321' }),
    ).rejects.toThrow('Persona with ID id-inexistente not found');
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('C09: elimina una persona existente', async () => {
    // ARRANGE
    const persona = ejemplo();
    repo.findOneBy.mockResolvedValue(persona);
    repo.remove.mockResolvedValue(persona);

    // ACT
    const resultado = await service.remove(persona.id_persona);

    // ASSERT
    expect(repo.remove).toHaveBeenCalledWith(persona);
    expect(resultado).toBeUndefined();
  });

  it('C10: no elimina una persona inexistente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.remove('id-inexistente')).rejects.toThrow(
      'Persona with ID id-inexistente not found',
    );
    expect(repo.remove).not.toHaveBeenCalled();
  });
});
