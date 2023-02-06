import { sign } from 'jsonwebtoken';

class TokenProvider{

  public async generateToken(secret: string, subject: string, expiresIn: string | number): Promise<string>{
    return sign({}, secret, {
      subject,
      expiresIn
    });
  }
}

export default new TokenProvider();
