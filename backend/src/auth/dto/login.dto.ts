/* eslint-disable @typescript-eslint/no-unsafe-call -- class-validator decorators; types from node_modules aren't fully resolved by ESLint */
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password: string;
}
