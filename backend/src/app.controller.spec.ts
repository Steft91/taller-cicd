import { Test, TestingModule } from '@nestjs/testing';
import { PersonaController } from './persona/persona.controller';
import { PersonaService } from './persona/persona.service';

describe('PersonaController', () => {
  let controller: PersonaController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [PersonaController],
      providers: [
        {
          provide: PersonaService,
          useValue: {},
        },
      ],
    }).compile();

    controller = app.get<PersonaController>(PersonaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
