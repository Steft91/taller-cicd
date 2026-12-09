import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Rol } from './entities/rol.entity';
import { CreateRolDto } from './dto/create-rol.dto';
import { RolService } from './rol.service';

describe('RolService', () => {
  let service: RolService;

  let repo: {
    create: jest.Mock<(dto: CreateRolDto) => Rol>;
    save: jest.Mock<(rol: Rol) => Promise<Rol>>;
    find: jest.Mock<() => Promise<Rol[]>>;
    findOneBy: jest.Mock<(id: { id_rol: string }) => Promise<Rol | null>>;
    remove: jest.Mock<(rol: Rol) => Promise<Rol>>;
  };

  const ejemplo = (): Rol => ({
    id_rol: '550e8400-e29b-41d4-a716-446655440001',
    nombre: 'Operador',
    descripcion: 'Gestiona el sistema bibliotecario',
    estado: true,
  });

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOneBy: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        { provide: getRepositoryToken(Rol), useValue: repo },
      ],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  it('C01: crea y guarda un rol', async () => {
    // ARRANGE
    const rol = ejemplo();
    const dto: CreateRolDto = {
      nombre: rol.nombre,
      descripcion: rol.descripcion,
      estado: rol.estado,
    };
    repo.create.mockReturnValue(rol);
    repo.save.mockResolvedValue(rol);

    // ACT
    const resultado = await service.create(dto);

    // ASSERT
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(rol);
    expect(resultado).toEqual(rol);
  });

  it('C02: lista los roles existentes', async () => {
    // ARRANGE
    const roles = [ejemplo()];
    repo.find.mockResolvedValue(roles);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual(roles);
  });

  it('C03: devuelve una lista vacía si no hay roles', async () => {
    // ARRANGE
    repo.find.mockResolvedValue([]);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(resultado).toEqual([]);
  });

  it('C04: obtiene un rol existente por UUID', async () => {
    // ARRANGE
    const rol = ejemplo();
    repo.findOneBy.mockResolvedValue(rol);

    // ACT
    const resultado = await service.findOne(rol.id_rol);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: rol.id_rol });
    expect(resultado).toEqual(rol);
  });

  it('C05: actualiza un rol existente', async () => {
    // ARRANGE
    const rol = ejemplo();
    repo.findOneBy.mockResolvedValue(rol);
    repo.save.mockResolvedValue({ ...rol, nombre: 'Administrador' });

    // ACT
    const resultado = await service.update(rol.id_rol, {
      nombre: 'Administrador',
    });

    // ASSERT
    expect(repo.save).toHaveBeenCalledWith(rol);
    expect(resultado.nombre).toBe('Administrador');
  });

  it('C06: propaga el error al guardar un rol', async () => {
    // ARRANGE
    const rol = ejemplo();
    const dto: CreateRolDto = { nombre: rol.nombre };
    repo.create.mockReturnValue(rol);
    repo.save.mockRejectedValue(new Error('Error al guardar'));

    // ACT
    const resultado = service.create(dto);

    // ASSERT
    await expect(resultado).rejects.toThrow('Error al guardar');
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(rol);
  });

  it('C07: rechaza un UUID de rol inexistente', async () => {
    // ARRANGE
    const id = 'id-inexistente';
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.findOne(id)).rejects.toThrow(
      `Rol with ID ${id} not found`,
    );
  });

  it('C08: no actualiza un rol inexistente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(
      service.update('id-inexistente', { nombre: 'Administrador' }),
    ).rejects.toThrow('Rol with ID id-inexistente not found');
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('C09: elimina un rol existente', async () => {
    // ARRANGE
    const rol = ejemplo();
    repo.findOneBy.mockResolvedValue(rol);
    repo.remove.mockResolvedValue(rol);

    // ACT
    const resultado = await service.remove(rol.id_rol);

    // ASSERT
    expect(repo.remove).toHaveBeenCalledWith(rol);
    expect(resultado).toBeUndefined();
  });

  it('C10: no elimina un rol inexistente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.remove('id-inexistente')).rejects.toThrow(
      'Rol with ID id-inexistente not found',
    );
    expect(repo.remove).not.toHaveBeenCalled();
  });
});
