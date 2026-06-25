import { IsString, IsOptional, MaxLength, MinLength, IsEmail } from 'class-validator';

export class UpdateUserDto {
    @IsString()
    @IsOptional()
    @MinLength(3, { message: 'First name must be at least 3 characters long' })
    @MaxLength(15, { message: 'First name must not exceed 15 characters' })
    firstName?: string;

    @IsString()
    @IsOptional()
    @MinLength(3, { message: 'Last name must be at least 3 characters long' })
    @MaxLength(15, { message: 'Last name must not exceed 15 characters' })
    lastName?: string;

    @IsEmail({}, { message: 'Email must be a valid email address' })
    @IsOptional()
    email?: string;
}
