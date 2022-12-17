import { userService } from '../services/api';

export async function RefreshSessionToken(refresh_token: string){
  return await userService.post(
    'users/refresh_sessiontoken/',
    {
      refresh_token
    },
    {
      headers: {
        'Content-Type': 'application/json'
      },
    },
  );
}

export async function RefreshAssociationToken(refresh_token: string){
  return await userService.post(
    'users/refresh_associationtoken/',
    {
      refresh_token
    },
    {
      headers: {
        'Content-Type': 'application/json'
      },
    },
  );
}
