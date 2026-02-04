import * as Joi from 'joi';

export const loginAuthSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

export const authRefreshToken = Joi.object({
  refreshToken: Joi.string().required(),
});

export const deleteRefreshToken = Joi.object({
  refreshToken: Joi.string().required(),
});
