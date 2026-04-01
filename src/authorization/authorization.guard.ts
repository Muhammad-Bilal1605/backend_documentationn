import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { ROLES_KEY } from './decorater/roles.decorater';


@Injectable()
export class AuthorizationGuard implements CanActivate {
constructor(private reflector: Reflector){}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {

    const request=context.switchToHttp().getRequest();
    const requiredRoles=this.reflector.getAllAndOverride<string[]>(ROLES_KEY,[
        context.getHandler(),
        context.getClass(),
    ]);

    const user_role=request.user.role;

    console.log({user:user_role, required:requiredRoles})
    if(!requiredRoles){
      return true;
    }
    else if(!requiredRoles.includes(user_role)){
      return false;
    }


    return true;
  }
}
