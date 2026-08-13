import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Factory } from './factory';
import { ApiRoutes } from '@app/common/src/api/routes';

type AppVariables = { userId: string };

export function createServer(): Hono<{ Variables: AppVariables }> {
  const app = new Hono<{ Variables: AppVariables }>();
  app.use('*', cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));

  const healthController = Factory.createHealthController();
  app.get(ApiRoutes.Health, (context) => healthController.check(context));

  const versionController = Factory.createVersionController();
  app.get(ApiRoutes.Version, (context) => versionController.show(context));

  const registrationController = Factory.createRegistrationController();
  app.post(ApiRoutes.Users.Register, (context) => registrationController.register(context));

  const authController = Factory.createAuthController();
  app.post(ApiRoutes.Auth.Login, (context) => authController.login(context));
  app.post(ApiRoutes.Auth.Verify, (context) => authController.verify(context));
  app.post(ApiRoutes.Auth.Refresh, (context) => authController.refresh(context));

  const authMiddleware = Factory.createAuthMiddleware();
  app.post(ApiRoutes.Auth.Logout, authMiddleware, (context) => authController.logout(context));

  const profileController = Factory.createProfileController();
  app.get(ApiRoutes.Profile.Me, authMiddleware, (context) => profileController.me(context));
  app.patch(ApiRoutes.Profile.Me, authMiddleware, (context) => profileController.updateMe(context));

  const adminMiddleware = Factory.createAdminMiddleware();
  const usersController = Factory.createUsersController();
  app.post(ApiRoutes.Users.Create, adminMiddleware, (context) => usersController.createUser(context));
  app.get(ApiRoutes.Users.List, adminMiddleware, (context) => usersController.listUsers(context));
  app.patch(ApiRoutes.Users.Role, adminMiddleware, (context) => usersController.changeRole(context));
  app.delete(ApiRoutes.Users.Delete, adminMiddleware, (context) => usersController.deleteUser(context));

  return app;
}
