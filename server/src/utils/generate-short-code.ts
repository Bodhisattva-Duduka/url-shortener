import { customAlphabet } from 'nanoid';

const generateCode = customAlphabet(
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  6
);

export default generateCode;