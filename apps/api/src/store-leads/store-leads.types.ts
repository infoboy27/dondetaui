import { IsEmail, IsIn, IsOptional, IsString, Length, MaxLength } from 'class-validator'
import { LEAD_STATUSES, type LeadStatus } from './store-lead'

export class CreateStoreLeadDto {
  @IsString() @Length(2, 120)
  storeName!: string

  @IsString() @Length(2, 120)
  contactName!: string

  @IsEmail({}, { message: 'Escribe un correo válido.' }) @MaxLength(200)
  email!: string

  @IsOptional() @IsString() @MaxLength(30)
  whatsapp?: string

  @IsOptional() @IsString() @MaxLength(200)
  website?: string

  @IsOptional() @IsString() @MaxLength(1000)
  message?: string

  // Honeypot: hidden from people, bots fill it in. Any value = silently dropped.
  @IsOptional() @IsString() @MaxLength(200)
  company?: string
}

export class UpdateStoreLeadDto {
  @IsIn(LEAD_STATUSES as unknown as string[])
  status!: LeadStatus
}
