const crypto = require('crypto');

const getKey = () => {
  if (!process.env.ENCRYPTION_SECRET) {
    throw new Error('ENCRYPTION_SECRET not configured');
  }
  return crypto.createHash('sha256').update(process.env.ENCRYPTION_SECRET).digest();
};

const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', getKey(), iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return `${iv.toString('base64')}:${encrypted}`;
};

const decrypt = (payload) => {
  if (!payload) return '';
  const [ivEnc, data] = payload.split(':');
  const iv = Buffer.from(ivEnc, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-cbc', getKey(), iv);
  let decrypted = decipher.update(data, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

module.exports = { encrypt, decrypt };
