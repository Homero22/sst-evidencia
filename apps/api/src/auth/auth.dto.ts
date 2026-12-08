import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}

export class RegisterDto extends LoginDto {
  @MinLength(8) declare password: string;
  @IsString() @MinLength(2) organizationName: string;
}

export class GoogleDto {
  @IsString() credential: string;
  @IsOptional() @IsString() @MinLength(2) organizationName?: string;
}
