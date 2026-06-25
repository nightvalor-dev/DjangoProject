import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3, { message: 'First name must be at least 3 characters long' })
    @MaxLength(15, { message: 'First name must not exceed 15 characters' })
    firstName!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3, { message: 'Last name must be at least 3 characters long' })
    @MaxLength(15, { message: 'Last name must not exceed 15 characters' })
    lastName!: string;
}
