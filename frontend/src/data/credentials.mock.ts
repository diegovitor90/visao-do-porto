import "server-only";

/**
 * Credenciais de DEMONSTRAÇÃO (só servidor: o import "server-only" quebra o build
 * se algum componente de cliente tentar importar este arquivo).
 * Senha de todos: Itaqui@2026, guardada como SHA-256.
 * Em produção este arquivo deixa de existir: senha e 2FA ficam no backend/IdP,
 * com hash lento (Argon2/bcrypt), nunca SHA-256 puro.
 */
const DEMO_HASH = "51d484d866f97edb6d584b294b07336d6dc09d88fc64dfa59bfe1b45d35b236e";

export const credentialsMock: Record<string, string> = {
  u_super: DEMO_HASH,
  u_admin: DEMO_HASH,
  u_gestor: DEMO_HASH,
  u_operador: DEMO_HASH,
  u_agente: DEMO_HASH,
};
