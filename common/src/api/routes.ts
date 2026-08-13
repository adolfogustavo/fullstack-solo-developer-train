export const ApiRoutes = {
  Health: '/health',
  Version: '/version',
  Auth: {
    Login: '/auth/login',
    Verify: '/auth/verify',
    Refresh: '/auth/refresh',
    Logout: '/auth/logout',
  },
  Users: {
    Register: '/users/register',
    List: '/users',
    Create: '/users',
    Role: '/users/:id/role',
    Delete: '/users/:id',
  },
  Profile: {
    Me: '/profile/me',
  },
} as const;
