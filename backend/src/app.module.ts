import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PersonaModule } from './persona/persona.module';
import { RolModule } from './rol/rol.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5434,
      username: 'biblioteca',
      password: process.env.POSTGRES_PASSWORD,
      database: 'biblioteca_db',
      autoLoadEntities: true,
      synchronize: false,
    }),

    PersonaModule,

    RolModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
