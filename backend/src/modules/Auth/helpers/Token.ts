import 'dotenv/config';
import crypto from 'crypto';
import { jwtVerify, SignJWT } from 'jose';

class Token {
  private static secret = new TextEncoder().encode(process.env.JWT_SECRET);

  public static async signAccessToken(id: string) {
    return new SignJWT()
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(id)
      .setIssuedAt()
      .setExpirationTime('15m')
      .sign(this.secret);
  }

  public static async verifyAccessToken(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.secret);
      return payload;
    } catch {
      return null;
    }
  }

  public static generateToken() {
    return crypto.randomBytes(48).toString('hex');
  }

  public static hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}

export default Token;
