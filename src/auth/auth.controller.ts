import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { authdto } from './dtos/auth.dtos';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {

    constructor(private authService:AuthService){}

    @Post('signup')
    @ApiOperation({
        summary: 'Register a new user',
        description: 'Creates a new user account for the given role (admin, customer, supplier, pharmacist, or staff). Password must contain at least one number and be 6+ characters. Returns a JWT access_token valid for 30 minutes.',
    })
    @ApiBody({ type: authdto })
    @ApiResponse({ status: 201, description: 'User registered successfully. Returns { access_token: string }.' })
    @ApiResponse({ status: 400, description: 'Validation error or password does not contain a number.' })
    signUp(@Body() dto:authdto){
        return this.authService.signUp(dto);
    }

    @Post('signin')
    @ApiOperation({
        summary: 'Sign in an existing user',
        description: 'Authenticates a user by email, password, and role. Verifies the password against the stored hash. Returns a JWT access_token valid for 30 minutes.',
    })
    @ApiBody({ type: authdto })
    @ApiResponse({ status: 201, description: 'Sign-in successful. Returns { access_token: string }.' })
    @ApiResponse({ status: 400, description: 'Invalid credentials or user not found.' })
    signIn(@Body() dto:authdto){
        return this.authService.sigin(dto);
    }

}
