import { IsEnum } from 'class-validator';

export enum IncomingPreStatus {
  PENDING   = 'PENDING',
  INVITED   = 'INVITED',
  APPROVED  = 'APPROVED',  // lo manda el front; backend lo normaliza a ACCEPTED
  ACCEPTED  = 'ACCEPTED',  // permitido por si alguna vez llega directo
  EXPIRED   = 'EXPIRED',
  REVOKED   = 'REVOKED',
  REJECTED  = 'REJECTED',  // lo manda el front; backend lo normaliza a REVOKED
}

export class UpdatePreRegisteredStatusDto {
  @IsEnum(IncomingPreStatus)
  status!: IncomingPreStatus;
}
