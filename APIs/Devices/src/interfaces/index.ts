export interface IAuthDevice{
  id: string;
  password: string;
  sessionToken?: string;
  associationToken?: string;
}