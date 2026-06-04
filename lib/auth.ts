import { client } from './insforge';

// --- Types ---

export type AuthUser = {
  id: string;
  email: string;
  emailVerified: boolean;
};

export type TeacherProfile = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  auth_user_id: string;
  subscription_status: string;
};

export type AuthResult<T> = {
  data: T | null;
  error: string | null;
};

// --- Error Messages (Spanish Rioplatense) ---

const ERRORS = {
  wrongCredentials: 'Usuario o contraseña incorrectos',
  invalidOtp: 'Código inválido. Pedí otro.',
  registrationFail: 'No se pudo crear la cuenta. Revisá los datos.',
  sessionExpired: 'Tu sesión expiró. Iniciá sesión de nuevo.',
  generic: 'Algo salió mal. Intentá de nuevo.',
} as const;

// --- Auth Helpers ---

export async function signUp(params: {
  email: string;
  password: string;
  name: string;
}): Promise<
  AuthResult<{
    user: AuthUser | null;
    requireEmailVerification: boolean;
  }>
> {
  const { data, error } = await client.auth.signUp(params);

  if (error) {
    return { data: null, error: ERRORS.registrationFail };
  }

  // When requireEmailVerification is true, InsForge may return
  // accessToken: null without a user object yet. That's still success.
  if (data?.requireEmailVerification) {
    return {
      data: {
        user: data.user
          ? {
              id: data.user.id,
              email: data.user.email,
              emailVerified: data.user.emailVerified ?? false,
            }
          : null,
        requireEmailVerification: true,
      },
      error: null,
    };
  }

  if (!data?.user) {
    return { data: null, error: ERRORS.registrationFail };
  }

  return {
    data: {
      user: {
        id: data.user.id,
        email: data.user.email,
        emailVerified: data.user.emailVerified ?? false,
      },
      requireEmailVerification: false,
    },
    error: null,
  };
}

export async function signInWithPassword(params: {
  email: string;
  password: string;
}): Promise<AuthResult<{ user: AuthUser }>> {
  const { data, error } = await client.auth.signInWithPassword(params);

  if (error || !data?.user) {
    return { data: null, error: ERRORS.wrongCredentials };
  }

  return {
    data: {
      user: {
        id: data.user.id,
        email: data.user.email,
        emailVerified: data.user.emailVerified ?? false,
      },
    },
    error: null,
  };
}

export async function verifyEmail(params: {
  email: string;
  otp: string;
}): Promise<AuthResult<{ user: AuthUser }>> {
  const { data, error } = await client.auth.verifyEmail(params);

  if (error || !data?.user) {
    return { data: null, error: ERRORS.invalidOtp };
  }

  return {
    data: {
      user: {
        id: data.user.id,
        email: data.user.email,
        emailVerified: data.user.emailVerified ?? false,
      },
    },
    error: null,
  };
}

export async function getCurrentUser(): Promise<
  AuthResult<{ user: AuthUser }>
> {
  const { data, error } = await client.auth.getCurrentUser();

  if (error || !data?.user) {
    return { data: null, error: null };
  }

  return {
    data: {
      user: {
        id: data.user.id,
        email: data.user.email,
        emailVerified: data.user.emailVerified ?? false,
      },
    },
    error: null,
  };
}

export async function signOut(): Promise<{ error: string | null }> {
  const { error } = await client.auth.signOut();
  return { error: error ? ERRORS.generic : null };
}

export async function resendVerificationEmail(
  email: string
): Promise<{ success: boolean; error: string | null }> {
  const { data, error } = await client.auth.resendVerificationEmail({
    email,
  });

  if (error || !data?.success) {
    return { success: false, error: ERRORS.generic };
  }

  return { success: true, error: null };
}

// --- Teacher Profile Helpers ---

export async function createTeacher(params: {
  authUserId: string;
  fullName: string;
  email: string;
  phone: string | null;
}): Promise<AuthResult<TeacherProfile>> {
  const { data, error } = await client.database
    .from('teacher')
    .insert([
      {
        auth_user_id: params.authUserId,
        full_name: params.fullName,
        email: params.email,
        phone: params.phone,
      },
    ])
    .select()
    .single();

  if (error || !data) {
    return { data: null, error: ERRORS.registrationFail };
  }

  return { data: data as TeacherProfile, error: null };
}

export async function fetchTeacherProfile(
  authUserId: string
): Promise<AuthResult<TeacherProfile>> {
  const { data, error } = await client.database
    .from('teacher')
    .select('*')
    .eq('auth_user_id', authUserId)
    .single();

  if (error || !data) {
    return { data: null, error: ERRORS.sessionExpired };
  }

  return { data: data as TeacherProfile, error: null };
}
